using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Display;
using Rhino.Geometry;
using Rhino.Geometry.Intersect;
namespace MongeSuite {
// Axes: X = linha de terra (abcissa), Y = afastamento, Z = cota.
// First dihedron: Y >= 0 and Z >= 0. PHP is Z = 0, PFP is Y = 0.
internal sealed class Light {
 // Conventional direction: from top to bottom, from front to back and from the observer's left to right.
 // The observer stands in front of PFP (positive Y) looking at it; positive abscissas lie to the observer's left.
 internal static readonly Vector3d Conventional=new Vector3d(-1,-1,-1);
 internal Vector3d Direction=Conventional;
 internal Point3d Source=Point3d.Unset;
 internal bool IsPoint=>Source.IsValid;
 internal Vector3d Ray(Point3d p){var d=IsPoint?p-Source:Direction;d.Unitize();return d;}
 // Shadow of p on PHP (plane 1) or PFP (plane 2), along the ray beyond p. False when the ray never reaches it.
 internal bool Hit(Point3d p,int plane,out Point3d q){
  q=Point3d.Unset;var d=IsPoint?p-Source:Direction;
  double c=plane==1?p.Z:p.Y,dc=plane==1?d.Z:d.Y;
  if(Math.Abs(dc)<1e-12)return false;
  double t=-c/dc;if(t<-1e-9)return false;
  q=p+d*t;if(plane==1)q.Z=0;else q.Y=0;return true;
 }
 // Real shadow in the first dihedron: the first projection plane the ray reaches.
 internal bool RealShadow(Point3d p,out Point3d q,out int plane){
  double tol=ShapeTools.Tolerance;q=Point3d.Unset;plane=0;
  bool h=Hit(p,1,out var a)&&a.Y>=-tol,f=Hit(p,2,out var b)&&b.Z>=-tol;
  if(h&&(!f||p.DistanceTo(a)<=p.DistanceTo(b))){q=a;plane=1;return true;}
  if(f){q=b;plane=2;return true;}
  return false;
 }
 internal bool Lit(Point3d p,Vector3d outward)=>outward*Ray(p)< -1e-9;
}
internal static class Solids {
 internal static Brep ToBrep(object v){
  if(v is Brep b)return b.DuplicateBrep();
  if(v is Extrusion e)return e.ToBrep();
  if(v is Surface s)return s.ToBrep();
  if(v is Box box)return box.ToBrep();
  if(v is Mesh m)return Brep.CreateFromMesh(m,true);
  return null;
 }
 internal static Brep Outward(Brep b){
  if(b.IsSolid&&b.SolidOrientation==BrepSolidOrientation.Inward)b.Flip();
  return b;
 }
 internal static Vector3d Normal(BrepFace f,Point3d p){
  f.ClosestPoint(p,out double u,out double v);var n=f.NormalAt(u,v);
  if(f.OrientationIsReversed)n.Reverse();return n;
 }
 static Point3d Inside(BrepFace f){
  using(var piece=f.DuplicateFace(false)){
   var mass=AreaMassProperties.Compute(piece);
   var c=mass!=null?mass.Centroid:f.PointAt(f.Domain(0).Mid,f.Domain(1).Mid);
   f.ClosestPoint(c,out double u,out double v);return f.PointAt(u,v);
  }
 }
 static List<Curve> Silhouettes(BrepFace f,Light light,double tol){
  var result=new List<Curve>();if(f.IsPlanar(tol))return result;
  using(var piece=f.DuplicateFace(false)){
   IEnumerable<Silhouette> found=null;
   try {found=light.IsPoint?Silhouette.Compute(piece,SilhouetteType.Projecting,light.Source,tol,0.01)
    :Silhouette.Compute(piece,SilhouetteType.Projecting,light.Direction,tol,0.01);}catch{}
   if(found!=null)foreach(var s in found)if(s?.Curve!=null&&s.Curve.GetLength()>tol)result.Add(s.Curve);
  }
  return result;
 }
 // Linha separatriz de luz e sombra: edges between a lit and an unlit face, plus the curves along which
 // light rays are tangent to curved faces (generatrices of cones and cylinders, great circle of the sphere).
 internal static List<Curve> Separatrix(Brep brep,Light light){
  double tol=ShapeTools.Tolerance;var pieces=new List<Curve>();
  foreach(var f in brep.Faces)pieces.AddRange(Silhouettes(f,light,tol));
  foreach(var e in brep.Edges){
   var faces=e.AdjacentFaces();if(faces.Length!=2||faces[0]==faces[1])continue;
   var f0=brep.Faces[faces[0]];var f1=brep.Faces[faces[1]];
   var curve=e.DuplicateCurve();var dom=curve.Domain;
   Func<double,bool> differs=t=>{var p=curve.PointAt(t);return light.Lit(p,Normal(f0,p))!=light.Lit(p,Normal(f1,p));};
   bool planar=f0.IsPlanar(tol)&&f1.IsPlanar(tol)&&!light.IsPoint;
   int n=planar?2:48;var ts=Enumerable.Range(0,n+1).Select(i=>dom.ParameterAt((i+.5)/(n+1))).ToList();
   if(planar){if(differs(dom.Mid))pieces.Add(curve);continue;}
   // Intervals where the two faces disagree, refined by bisection at each change.
   double? start=null;bool prev=false;double prevT=dom.Min;
   for(int i=0;i<ts.Count;i++){
    bool d=differs(ts[i]);
    if(i==0){if(d)start=dom.Min;}
    else if(d!=prev){
     double a=ts[i-1],b=ts[i];for(int k=0;k<30;k++){double m=(a+b)/2;if(differs(m)==prev)a=m;else b=m;}
     if(d)start=(a+b)/2;else if(start.HasValue){Add(curve,start.Value,(a+b)/2,pieces,tol);start=null;}
    }
    prev=d;prevT=ts[i];
   }
   if(start.HasValue)Add(curve,start.Value,dom.Max,pieces,tol);
  }
  var joined=Curve.JoinCurves(pieces,tol*10);
  return joined!=null&&joined.Length>0?joined.ToList():pieces;
 }
 static void Add(Curve c,double a,double b,List<Curve> list,double tol){
  if(b-a<=1e-12)return;var t=c.Trim(a,b);if(t!=null&&t.GetLength()>tol)list.Add(t);
 }
 // Sombra própria: unlit faces. Curved faces are split along their separatrix before classification.
 internal static List<Brep> OwnShadow(Brep brep,Light light){
  double tol=ShapeTools.Tolerance;var result=new List<Brep>();
  foreach(var f in brep.Faces){
   var cut=Silhouettes(f,light,tol);Brep parts=null;
   if(cut.Count>0)try {parts=f.Split(cut,tol);}catch{parts=null;}
   if(parts==null||parts.Faces.Count==0){
    var p=Inside(f);if(!light.Lit(p,Normal(f,p)))result.Add(f.DuplicateFace(false));
    continue;
   }
   foreach(var g in parts.Faces){var p=Inside(g);if(!light.Lit(p,Normal(g,p)))result.Add(g.DuplicateFace(false));}
  }
  return result;
 }
 internal static Polyline Sample(Curve c){
  if(c.TryGetPolyline(out var poly))return poly;
  if(c.IsLinear())return new Polyline(new[]{c.PointAtStart,c.PointAtEnd});
  var t=c.DivideByCount(64,true);var result=new Polyline(t.Select(c.PointAt));
  if(c.IsClosed&&result.Count>0&&result[0].DistanceTo(result[result.Count-1])>1e-12)result.Add(result[0]);
  return result;
 }
}
internal static class Regions {
 internal static Plane PlaneOf(int plane)=>plane==1?Plane.WorldXY:new Plane(Point3d.Origin,Vector3d.XAxis,Vector3d.ZAxis);
 // Projects a closed outline from the light onto PHP or PFP. Null when any vertex has no shadow there.
 internal static Curve Project(Polyline outline,Light light,int plane){
  var q=new Polyline();foreach(var p in outline){if(!light.Hit(p,plane,out var s))return null;q.Add(s);}
  if(q.Count<2)return null;return new PolylineCurve(q);
 }
 static double Area(Curve c){if(c==null||!c.IsClosed)return 0;var m=AreaMassProperties.Compute(c);return m==null?0:m.Area;}
 // Union of closed outlines, clipped to the visible half of the projection plane (first dihedron).
 internal static List<Curve> ClipToFirstDihedron(IEnumerable<Curve> closed,int plane){
  double tol=ShapeTools.Tolerance;var list=closed.Where(c=>c!=null&&c.IsClosed&&Area(c)>tol*tol).ToList();
  var result=new List<Curve>();if(list.Count==0)return result;
  var union=list.Count>1?Curve.CreateBooleanUnion(list,tol):null;
  var merged=union!=null&&union.Length>0?union.ToList():list;
  var box=BoundingBox.Empty;foreach(var c in merged)box.Union(c.GetBoundingBox(true));
  double far=(plane==1?box.Max.Y:box.Max.Z);if(far<=tol)return result;
  double m=box.Diagonal.Length+1;
  var half=plane==1
   ?new Rectangle3d(Plane.WorldXY,new Point3d(box.Min.X-m,0,0),new Point3d(box.Max.X+m,box.Max.Y+m,0)).ToNurbsCurve()
   :new Rectangle3d(PlaneOf(2),new Interval(box.Min.X-m,box.Max.X+m),new Interval(0,box.Max.Z+m)).ToNurbsCurve();
  foreach(var c in merged){
   var bb=c.GetBoundingBox(true);double low=plane==1?bb.Min.Y:bb.Min.Z;
   if(low>=-tol){result.Add(c);continue;}
   var cut=Curve.CreateBooleanIntersection(c,half,tol);
   if(cut!=null)result.AddRange(cut);
  }
  return result;
 }
 // Clips an open polyline to the first-dihedron half of a projection plane.
 internal static List<Curve> ClipOpen(Polyline poly,int plane){
  var result=new List<Curve>();Func<Point3d,double> f=p=>plane==1?p.Y:p.Z;
  for(int i=0;i+1<poly.Count;i++){
   Point3d a=poly[i],b=poly[i+1];double fa=f(a),fb=f(b);
   if(fa<0&&fb<0)continue;
   if(fa<0)a=a+(b-a)*(fa/(fa-fb));else if(fb<0)b=a+(b-a)*(fa/(fa-fb));
   if(a.DistanceTo(b)>1e-9)result.Add(new LineCurve(a,b));
  }
  var joined=Curve.JoinCurves(result);return joined!=null&&joined.Length>0?joined.ToList():result;
 }
 // Parallel hatch lines inside closed regions lying in one plane. Angle in degrees from the plane's X axis.
 internal static List<Line> Hatch(IEnumerable<Curve> regions,Plane plane,double angle,double spacing){
  var result=new List<Line>();double tol=ShapeTools.Tolerance;if(!(spacing>tol))return result;
  var closed=regions.Where(c=>c!=null&&c.IsClosed).ToList();if(closed.Count==0)return result;
  double a=angle*Math.PI/180;var dir=plane.XAxis*Math.Cos(a)+plane.YAxis*Math.Sin(a);dir.Unitize();
  var perp=Vector3d.CrossProduct(plane.ZAxis,dir);perp.Unitize();
  double minD=double.MaxValue,maxD=double.MinValue,minP=double.MaxValue,maxP=double.MinValue;
  foreach(var c in closed)foreach(var p in c.GetBoundingBox(true).GetCorners()){
   var v=p-plane.Origin;double d=v*dir,q=v*perp;
   minD=Math.Min(minD,d);maxD=Math.Max(maxD,d);minP=Math.Min(minP,q);maxP=Math.Max(maxP,q);
  }
  if((maxP-minP)/spacing>4000)spacing=(maxP-minP)/4000;
  double first=Math.Ceiling(minP/spacing)*spacing;
  for(double s=first;s<=maxP;s+=spacing){
   var line=new Line(plane.Origin+perp*s+dir*(minD-1),plane.Origin+perp*s+dir*(maxD+1));
   var lc=new LineCurve(line);var ts=new List<double>();
   foreach(var c in closed){var x=Intersection.CurveCurve(c,lc,tol,tol);if(x!=null)foreach(var e in x){ts.Add(e.ParameterB);if(e.IsOverlap)ts.Add(e.OverlapB.Max);}}
   ts.Sort();
   for(int i=0;i+1<ts.Count;i++){
    if(ts[i+1]-ts[i]<=1e-9)continue;var m=lc.PointAt((ts[i]+ts[i+1])/2);
    int inside=closed.Count(c=>c.Contains(m,plane,tol)==PointContainment.Inside);
    if(inside%2==1)result.Add(new Line(lc.PointAt(ts[i]),lc.PointAt(ts[i+1])));
   }
  }
  return result;
 }
 // Plane of a planar face with its X axis aligned with the linha de terra where possible.
 internal static bool FacePlane(Brep face,out Plane plane){
  plane=Plane.Unset;if(face==null||face.Faces.Count!=1||!face.Faces[0].TryGetPlane(out var p,ShapeTools.Tolerance))return false;
  var x=Vector3d.XAxis-(Vector3d.XAxis*p.ZAxis)*p.ZAxis;if(x.Length<1e-6)x=Vector3d.YAxis-(Vector3d.YAxis*p.ZAxis)*p.ZAxis;
  plane=new Plane(p.Origin,x,Vector3d.CrossProduct(p.ZAxis,x));return plane.IsValid;
 }
}
internal static class LightInputs {
 internal const string DirHelp="Direction of the light rays. Default: conventional direction (-1,-1,-1), from top to bottom, front to back and left to right";
 internal const string PointHelp="Optional point light source. When connected it replaces the light direction";
 internal static Light Read(IGH_DataAccess da,int index,GH_Component c){
  var light=new Light();var dir=Light.Conventional;da.GetData(index,ref dir);
  Point3d point=Point3d.Unset;if(da.GetData(index+1,ref point)&&point.IsValid){light.Source=point;c.Message="Point light";}
  else {if(dir.IsTiny()){c.AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Light direction must not be zero.");return null;}
   light.Direction=dir;c.Message=dir.IsParallelTo(Light.Conventional,1e-6)==1?"Conventional":"Parallel light";}
  return light;
 }
 internal static List<object> Values(IGH_DataAccess da,int index){
  var goo=new List<IGH_Goo>();da.GetDataList(index,goo);return goo.Select(ShapeTools.Value).Where(v=>v!=null).ToList();
 }
}
}
