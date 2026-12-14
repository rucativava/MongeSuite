using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Rhino.Display;
using Rhino.Geometry;
namespace MongeSuite {
internal static class Icons {
 static readonly Color Blue=Color.FromArgb(26,79,138);
 internal static Bitmap Shadow(){var b=new Bitmap(24,24);using(var g=Graphics.FromImage(b)){g.Clear(Color.Transparent);
  using(var pen=new Pen(Blue,2)){g.DrawLine(pen,1,20,23,20);g.DrawRectangle(pen,4,7,7,9);}
  using(var h=new Pen(Color.FromArgb(90,90,90),1))for(int i=0;i<4;i++)g.DrawLine(h,12+i*3,17,15+i*3,20);
  using(var r=new Pen(Color.Goldenrod,1)){g.DrawLine(r,2,1,11,7);g.DrawLine(r,8,1,22,17);}}return b;}
 internal static Bitmap Tangent(){var b=new Bitmap(24,24);using(var g=Graphics.FromImage(b)){g.Clear(Color.Transparent);
  using(var pen=new Pen(Blue,2)){g.DrawEllipse(pen,3,9,10,10);}
  using(var p=new Pen(Color.Goldenrod,2)){g.DrawLine(p,6,2,22,20);}
  using(var f=new SolidBrush(Color.FromArgb(90,Color.Goldenrod)))g.FillPolygon(f,new[]{new System.Drawing.Point(6,2),new System.Drawing.Point(14,2),new System.Drawing.Point(23,13),new System.Drawing.Point(22,20)});}return b;}
 internal static Bitmap Section(){var b=new Bitmap(24,24);using(var g=Graphics.FromImage(b)){g.Clear(Color.Transparent);
  using(var pen=new Pen(Blue,2)){g.DrawLine(pen,12,2,3,21);g.DrawLine(pen,12,2,21,21);g.DrawLine(pen,3,21,21,21);}
  using(var p=new Pen(Color.FromArgb(190,70,58),2)){g.DrawLine(p,1,9,23,14);}
  using(var f=new SolidBrush(Color.FromArgb(120,190,70,58)))g.FillPolygon(f,new[]{new System.Drawing.Point(9,8),new System.Drawing.Point(15,10),new System.Drawing.Point(17,14),new System.Drawing.Point(7,13)});}return b;}
}
// Sombras: sombra própria, separatriz e sombra projetada nos planos de projeção, só no 1.º diedro.
public sealed class MongeShadows:GH_Component {
 public MongeShadows():base("Monge Shadows","Shadows","Own and cast shadows on PHP and PFP (first dihedron only). The separatrix comes from the tangent (rasante) planes; use Monge Tangent Planes to see them.",Tabs.Suite,Tabs.Shadows){}
 public override Guid ComponentGuid=>new Guid("5f0c1d8e-6a3b-4f7e-9d21-3c8b7a4e9f10");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(Icons.Shadow());
 public override GH_Exposure Exposure=>GH_Exposure.primary;
 readonly List<Curve> castH=new List<Curve>(),castF=new List<Curve>(),separatrix=new List<Curve>();
 readonly List<Point3d> points=new List<Point3d>();
 readonly List<Brep> own=new List<Brep>();readonly List<Mesh> ownMeshes=new List<Mesh>();
 readonly List<Line> hatch=new List<Line>();
 Color colour=Color.FromArgb(70,70,70);int width=1;Point3d source=Point3d.Unset;
 // Old files can store Optional=false; keep this input optional when reading them.
 public override bool Read(GH_IO.Serialization.GH_IReader reader){bool ok=base.Read(reader);Params.Input[2].Optional=true;return ok;}
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddGenericParameter("Geometry","G","Points, curves (segments, polygons, circles) and solids (Breps, extrusions, meshes) in the first dihedron",GH_ParamAccess.list);
  p.AddVectorParameter("Light direction","Dir",LightInputs.DirHelp,GH_ParamAccess.item,Light.Conventional);
  p.AddPointParameter("Light point","Point",LightInputs.PointHelp,GH_ParamAccess.item);
  p[2].Optional=true;
  p.AddNumberParameter("Hatch angle","Angle","Hatch direction in degrees, measured in each plane from the linha de terra (X axis)",GH_ParamAccess.item,45);
  p.AddNumberParameter("Hatch spacing","Spacing","Distance between hatch lines, in model units",GH_ParamAccess.item,0.5);
  p.AddIntegerParameter("Hatch width","Width","Hatch line thickness in pixels",GH_ParamAccess.item,1);
  p.AddColourParameter("Hatch colour","Colour","Hatch and outline colour",GH_ParamAccess.item,Color.FromArgb(70,70,70));
  p.AddBooleanParameter("Own shadow","Own","Hatch the own shadow (sombra própria) of solids as well",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddCurveParameter("Shadow PHP","ShH","Cast shadow (sombra projetada) on PHP, real part only",GH_ParamAccess.list);
  p.AddCurveParameter("Shadow PFP","ShF","Cast shadow (sombra projetada) on PFP, real part only",GH_ParamAccess.list);
  p.AddPointParameter("Shadow points","Pts","Shadows of input points",GH_ParamAccess.list);
  p.AddBrepParameter("Own shadow","Own","Unlit faces of solids (sombra própria)",GH_ParamAccess.list);
  p.AddCurveParameter("Separatrix","Sep","Linha separatriz de luz e sombra of each solid",GH_ParamAccess.list);
  p.AddLineParameter("Hatch","Hatch","Hatch lines of cast and own shadows",GH_ParamAccess.list);
 }
 protected override void SolveInstance(IGH_DataAccess da){
  castH.Clear();castF.Clear();separatrix.Clear();points.Clear();own.Clear();ownMeshes.Clear();hatch.Clear();
  var values=LightInputs.Values(da,0);var light=LightInputs.Read(da,1,this);if(light==null)return;source=light.Source;
  double angle=45,spacing=.5;bool showOwn=true;
  da.GetData(3,ref angle);da.GetData(4,ref spacing);da.GetData(5,ref width);da.GetData(6,ref colour);da.GetData(7,ref showOwn);
  width=Math.Max(1,Math.Min(10,width));double tol=ShapeTools.Tolerance;
  var closedH=new List<Curve>();var closedF=new List<Curve>();bool outside=false;
  foreach(var v in values){
   var box=v is Point3d pt?new BoundingBox(pt,pt):(v as GeometryBase)?.GetBoundingBox(true)??BoundingBox.Unset;
   if(box.IsValid&&(box.Min.Y< -tol||box.Min.Z< -tol))outside=true;
   if(v is Point3d||v is Rhino.Geometry.Point){
    var q=v is Point3d a?a:((Rhino.Geometry.Point)v).Location;
    if(light.RealShadow(q,out var s,out _))points.Add(s);continue;
   }
   var curve=AsCurve(v);
   if(curve!=null){
    var poly=Solids.Sample(curve);separatrix.Add(curve);
    if(curve.IsClosed&&curve.IsPlanar(tol)){
     var h=Regions.Project(poly,light,1);if(h!=null)closedH.Add(h);
     var f=Regions.Project(poly,light,2);if(f!=null)closedF.Add(f);
    } else foreach(int plane in new[]{1,2}){
     var proj=Regions.Project(poly,light,plane);if(proj==null)continue;proj.TryGetPolyline(out var pl);
     (plane==1?castH:castF).AddRange(Regions.ClipOpen(pl,plane));
    }
    continue;
   }
   var brep=Solids.ToBrep(v);
   if(brep==null){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Unsupported geometry: "+v.GetType().Name);continue;}
   Solids.Outward(brep);
   var sep=Solids.Separatrix(brep,light);separatrix.AddRange(sep);
   // Outline of the cast shadow: projected separatrix loops, plus projected planar faces for robustness
   // with non-convex solids. Their union is the shadow region.
   var outlines=sep.Where(c=>c.IsClosed).Select(Solids.Sample).ToList();
   foreach(var face in brep.Faces)if(face.IsPlanar(tol)){
    var loop=face.OuterLoop.To3dCurve();if(loop!=null)outlines.Add(Solids.Sample(loop));
   }
   foreach(var o in outlines){
    var h=Regions.Project(o,light,1);if(h!=null)closedH.Add(h);
    var f=Regions.Project(o,light,2);if(f!=null)closedF.Add(f);
   }
   own.AddRange(Solids.OwnShadow(brep,light));
  }
  if(outside)AddRuntimeMessage(GH_RuntimeMessageLevel.Remark,"Some geometry lies outside the first dihedron; only real shadows on PHP and PFP are drawn.");
  var regionH=Regions.ClipToFirstDihedron(closedH,1);var regionF=Regions.ClipToFirstDihedron(closedF,2);
  castH.AddRange(regionH);castF.AddRange(regionF);
  hatch.AddRange(Regions.Hatch(regionH,Regions.PlaneOf(1),angle,spacing));
  hatch.AddRange(Regions.Hatch(regionF,Regions.PlaneOf(2),angle,spacing));
  if(showOwn)foreach(var face in own){
   if(Regions.FacePlane(face,out var plane)){
    var loops=face.Faces[0].Loops.Select(l=>l.To3dCurve()).Where(c=>c!=null);
    hatch.AddRange(Regions.Hatch(loops,plane,angle,spacing));
   } else {var m=Mesh.CreateFromBrep(face,MeshingParameters.FastRenderMesh);if(m!=null)ownMeshes.AddRange(m);}
  }
  da.SetDataList(0,castH);da.SetDataList(1,castF);da.SetDataList(2,points);da.SetDataList(3,own);
  da.SetDataList(4,separatrix);da.SetDataList(5,hatch);
 }
 static Curve AsCurve(object v){
  if(v is Curve c)return c.DuplicateCurve();if(v is Line l)return new LineCurve(l);if(v is Polyline p)return new PolylineCurve(p);
  if(v is Circle ci)return new ArcCurve(ci);if(v is Arc a)return new ArcCurve(a);if(v is Rectangle3d r)return r.ToNurbsCurve();
  return null;
 }
 public override BoundingBox ClippingBox {get{var b=BoundingBox.Empty;
  foreach(var c in castH.Concat(castF).Concat(separatrix))b.Union(c.GetBoundingBox(true));
  foreach(var l in hatch)b.Union(l.BoundingBox);foreach(var p in points)b.Union(p);if(source.IsValid)b.Union(source);return b;}}
 public override void DrawViewportMeshes(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawMeshes(a));
 void DrawMeshes(IGH_PreviewArgs a){
  if(Hidden||Locked)return;var m=new DisplayMaterial(colour,0.55);
  foreach(var mesh in ownMeshes)a.Display.DrawMeshShaded(mesh,m);
 }
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  foreach(var l in hatch)a.Display.DrawLine(l,colour,width);
  foreach(var c in castH.Concat(castF))a.Display.DrawCurve(c,colour,width+1);
  foreach(var c in separatrix)a.Display.DrawCurve(c,Color.FromArgb(190,70,58),2);
  foreach(var p in points)a.Display.DrawPoint(p,PointStyle.RoundSimple,4,colour);
  if(source.IsValid)a.Display.DrawPoint(source,PointStyle.RoundActivePoint,6,Color.Goldenrod);
 }
}
// Planos tangentes (cones, cilindros, esfera) e rasantes (pirâmides, prismas) que contêm raios luminosos.
public sealed class MongeTangentPlanes:GH_Component {
 public MongeTangentPlanes():base("Monge Tangent Planes","Tangent","Planes tangent (rasante) to solids and containing light rays. They define the separatrix used by Monge Shadows.",Tabs.Suite,Tabs.Shadows){}
 public override Guid ComponentGuid=>new Guid("a3e7b9c2-1d4f-4a6b-8e90-7f2c5d1b3a64");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(Icons.Tangent());
 public override GH_Exposure Exposure=>GH_Exposure.primary;
 readonly List<Curve> separatrix=new List<Curve>();readonly List<Plane> planes=new List<Plane>();
 readonly List<Brep> patches=new List<Brep>();readonly List<Line> rays=new List<Line>();
 bool showPlanes=true,showRays=true;Point3d source=Point3d.Unset;
 // Old files can store Optional=false; keep this input optional when reading them.
 public override bool Read(GH_IO.Serialization.GH_IReader reader){bool ok=base.Read(reader);Params.Input[2].Optional=true;return ok;}
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddGenericParameter("Solids","S","Solids (Breps, extrusions, meshes): pyramids, prisms, cones, cylinders, spheres",GH_ParamAccess.list);
  p.AddVectorParameter("Light direction","Dir",LightInputs.DirHelp,GH_ParamAccess.item,Light.Conventional);
  p.AddPointParameter("Light point","Point",LightInputs.PointHelp,GH_ParamAccess.item);
  p[2].Optional=true;
  p.AddIntegerParameter("Samples","N","Tangent planes per curved piece of separatrix",GH_ParamAccess.item,3);
  p.AddBooleanParameter("Show planes","Planes","Draw the tangent planes, from the separatrix to the shadow",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Show rays","Rays","Draw the light rays through the separatrix",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddCurveParameter("Separatrix","Sep","Linha separatriz de luz e sombra",GH_ParamAccess.list);
  p.AddPlaneParameter("Tangent planes","Pl","Tangent / rasante planes, each containing a light ray",GH_ParamAccess.list);
  p.AddBrepParameter("Plane patches","Patch","Part of each plane between the separatrix and its shadow",GH_ParamAccess.list);
  p.AddLineParameter("Light rays","Rays","Light rays from the separatrix to the real shadow",GH_ParamAccess.list);
 }
 protected override void SolveInstance(IGH_DataAccess da){
  separatrix.Clear();planes.Clear();patches.Clear();rays.Clear();
  var values=LightInputs.Values(da,0);var light=LightInputs.Read(da,1,this);if(light==null)return;source=light.Source;
  int samples=3;da.GetData(3,ref samples);da.GetData(4,ref showPlanes);da.GetData(5,ref showRays);samples=Math.Max(1,Math.Min(24,samples));
  foreach(var v in values){
   var brep=Solids.ToBrep(v);if(brep==null){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Only solids are supported: "+v.GetType().Name);continue;}
   Solids.Outward(brep);
   foreach(var c in Solids.Separatrix(brep,light)){
    separatrix.Add(c);
    var segments=c.DuplicateSegments();if(segments==null||segments.Length==0)segments=new[]{c};
    foreach(var s in segments){
     if(s.IsLinear())Add(s.PointAtStart,s.PointAtEnd,light);
     else {var len=s.GetLength()/(samples*2);
      foreach(var t in s.DivideByCount(samples+1,false)??new double[0]){var p=s.PointAt(t);var d=s.TangentAt(t);Add(p-d*len,p+d*len,light);}}
    }
   }
  }
  da.SetDataList(0,separatrix);da.SetDataList(1,planes);da.SetDataList(2,patches);da.SetDataList(3,rays);
 }
 void Add(Point3d a,Point3d b,Light light){
  var ray=light.Ray((a+b)/2);var x=b-a;if(x.IsTiny()||x.IsParallelTo(ray,1e-6)!=0)return;
  planes.Add(new Plane(a,x,ray));
  if(light.RealShadow(a,out var sa,out _))rays.Add(new Line(a,sa));
  if(light.RealShadow(b,out var sb,out _))rays.Add(new Line(b,sb));
  // Patch on the plane where the midpoint casts its real shadow, so the quad stays planar.
  if(light.RealShadow((a+b)/2,out _,out int plane)&&light.Hit(a,plane,out var qa)&&light.Hit(b,plane,out var qb)){
   var patch=Brep.CreateFromCornerPoints(a,b,qb,qa,ShapeTools.Tolerance);if(patch!=null)patches.Add(patch);
  }
 }
 public override BoundingBox ClippingBox {get{var b=BoundingBox.Empty;foreach(var c in separatrix)b.Union(c.GetBoundingBox(true));
  foreach(var p in patches)b.Union(p.GetBoundingBox(true));foreach(var r in rays)b.Union(r.BoundingBox);if(source.IsValid)b.Union(source);return b;}}
 public override void DrawViewportMeshes(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawMeshes(a));
 void DrawMeshes(IGH_PreviewArgs a){
  if(Hidden||Locked||!showPlanes)return;var m=new DisplayMaterial(Color.Goldenrod,0.75);
  foreach(var p in patches)a.Display.DrawBrepShaded(p,m);
 }
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  foreach(var c in separatrix)a.Display.DrawCurve(c,Color.FromArgb(190,70,58),2);
  if(showPlanes)foreach(var p in patches)a.Display.DrawBrepWires(p,Color.DarkGoldenrod,-1);
  if(showRays)foreach(var r in rays)a.Display.DrawDottedLine(r.From,r.To,Color.DarkGoldenrod);
  if(source.IsValid)a.Display.DrawPoint(source,PointStyle.RoundActivePoint,6,Color.Goldenrod);
 }
}
}
