using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Display;
using Rhino.DocObjects;
using Rhino.Geometry;
[assembly: System.Reflection.AssemblyVersion("0.2.1.0")]
namespace MongeSuite {
public sealed class SuiteInfo:GH_AssemblyInfo {
 public override string Name=>"MongeSuite";
 internal const string VersionText="0.2.1";
 public override string Version=>VersionText;
 public override string Description=>"Projection, folding, shadows and sections for descriptive geometry (Monge method).";
 public override string AuthorName=>"Pedro Varela";
 public override string AuthorContact=>"";
 public override Guid Id=>new Guid("6be4f285-394e-452b-b1ed-e145f74a1900");
 public override Bitmap Icon=>SuiteIcon.Create(false);
}
internal static class SuiteIcon {
 internal static Bitmap Create(bool fold){var b=new Bitmap(24,24);using(var g=Graphics.FromImage(b)){
  g.Clear(Color.Transparent);using(var pen=new Pen(Color.FromArgb(26,79,138),2)){
   g.DrawLine(pen,3,19,21,19);g.DrawLine(pen,7,4,7,19);
   g.DrawLine(pen,7,9,17,9);g.DrawLine(pen,17,9,17,19);
   if(fold){g.DrawArc(pen,8,2,12,12,210,150);g.DrawLine(pen,19,5,21,9);}
   else {g.DrawEllipse(pen,14,6,6,6);g.FillEllipse(Brushes.DarkBlue,15,16,4,4);}
  }}return b;}
}
internal sealed class Shape {
 internal string Name;
 internal readonly List<Point3d> Points=new List<Point3d>();
 internal readonly List<Curve> Curves=new List<Curve>();
 internal Point3d Anchor=>Points.Count>0?Points[0]:Curves.Count>0?Curves[0].PointAtNormalizedLength(.5):Point3d.Unset;
 internal IEnumerable<object> Objects=>Points.Cast<object>().Concat(Curves.Cast<object>());
}
internal static class ShapeTools {
 internal static object Value(IGH_Goo goo){try{return goo?.ScriptVariable();}catch{return null;}}
 internal static Shape Parse(object v,string name){
  var s=new Shape{Name=name};
  if(v is Point3d p)s.Points.Add(p);
  else if(v is Rhino.Geometry.Point point)s.Points.Add(point.Location);
  else if(v is Line line)s.Curves.Add(new LineCurve(line));
  else if(v is Arc arc)s.Curves.Add(new ArcCurve(arc));
  else if(v is Circle circle)s.Curves.Add(new ArcCurve(circle));
  else if(v is Polyline poly)s.Curves.Add(new PolylineCurve(poly));
  else if(v is Curve curve)s.Curves.Add(curve.DuplicateCurve());
  else if(v is Brep brep){foreach(var edge in brep.Edges)s.Curves.Add(edge.DuplicateCurve());}
  else if(v is Mesh mesh){for(int i=0;i<mesh.TopologyEdges.Count;i++){
   var edge=mesh.TopologyEdges.EdgeLine(i);if(edge.IsValid)s.Curves.Add(new LineCurve(edge));}}
  else if(v is PointCloud cloud){foreach(var item in cloud)s.Points.Add(item.Location);}
  else if(v is Surface surface){using(var b=surface.ToBrep())if(b!=null)foreach(var edge in b.Edges)s.Curves.Add(edge.DuplicateCurve());}
  else if(v is Extrusion extrusion){using(var b=extrusion.ToBrep())if(b!=null)foreach(var edge in b.Edges)s.Curves.Add(edge.DuplicateCurve());}
  return s;
 }
 internal static Point3d Project(Point3d p,int plane)=>plane==1?new Point3d(p.X,p.Y,0):plane==2?new Point3d(p.X,0,p.Z):new Point3d(0,p.Y,p.Z);
 internal static Transform Projection(int plane)=>Transform.PlanarProjection(plane==1?Plane.WorldXY:plane==2?new Plane(Point3d.Origin,Vector3d.YAxis):new Plane(Point3d.Origin,Vector3d.XAxis));
 internal static Shape TransformShape(Shape input,Transform xf){var result=new Shape{Name=input.Name};
  foreach(var p in input.Points){var q=p;q.Transform(xf);result.Points.Add(q);}
  foreach(var c in input.Curves){
   var q=c.DuplicateCurve();
   if(q.Transform(xf)&&q.IsValid)result.Curves.Add(q);
   else {q.Dispose();var p=c.PointAtStart;p.Transform(xf);result.Points.Add(p);}
  }
  return result;
 }
 internal static IEnumerable<Point3d> Samples(Shape s){foreach(var p in s.Points.Take(50))yield return p;
  foreach(var c in s.Curves.Take(25))for(int i=0;i<=4;i++)yield return c.PointAtNormalizedLength(i/4.0);
 }
 internal static void Draw(Shape s,IGH_PreviewArgs a,Color color){
  foreach(var c in s.Curves)a.Display.DrawCurve(c,color,2);
  foreach(var p in s.Points)a.Display.DrawPoint(p,PointStyle.RoundSimple,5,color);
 }
 internal static void Label(string name,Point3d at,IGH_PreviewArgs a,Color color){
  if(string.IsNullOrWhiteSpace(name)||!at.IsValid)return;
  double scale;if(!a.Viewport.GetWorldToScreenScale(at,out scale)||scale<=0)return;
  var p=at+a.Viewport.CameraX*(7/scale)+a.Viewport.CameraY*(7/scale);
  a.Display.Draw3dText(name,color,new Plane(p,a.Viewport.CameraX,a.Viewport.CameraY),14/scale,"Arial",false,false,TextHorizontalAlignment.Left,TextVerticalAlignment.Bottom);
 }
 internal static double Tolerance=>Math.Max(Rhino.RhinoDoc.ActiveDoc?.ModelAbsoluteTolerance??0.001,1e-9);
 // Depth that decides which coincident projection is written first: nearest to the observer of that plane.
 static double Depth(Point3d p,int plane)=>plane==1?p.Z:plane==2?p.Y:p.X;
 // Labels for one projection plane. Point objects whose projections coincide share one label "A₁ ≡ B₁",
 // ordered from the point nearest to the observer (visible) to the farthest.
 internal static List<Tuple<Point3d,string>> Labels(IList<Shape> projected,IList<Shape> source,int plane,string suffix){
  var result=new List<Tuple<Point3d,string>>();var used=new bool[projected.Count];double tol=Tolerance;
  for(int i=0;i<projected.Count;i++){
   if(used[i])continue;var s=projected[i];var at=s.Anchor;
   if(string.IsNullOrWhiteSpace(s.Name)||!at.IsValid){used[i]=true;continue;}
   var group=new List<int>{i};used[i]=true;
   if(IsPoint(s))for(int k=i+1;k<projected.Count;k++){
    if(used[k]||!IsPoint(projected[k])||string.IsNullOrWhiteSpace(projected[k].Name))continue;
    if(projected[k].Anchor.DistanceTo(at)<=tol){group.Add(k);used[k]=true;}
   }
   if(group.Count>1)group=group.OrderByDescending(k=>k<source.Count&&source[k].Anchor.IsValid?Depth(source[k].Anchor,plane):0).ToList();
   result.Add(Tuple.Create(at,string.Join(" ≡ ",group.Select(k=>projected[k].Name+suffix))));
  }
  return result;
 }
 internal static bool IsPoint(Shape s)=>s.Points.Count==1&&s.Curves.Count==0;
 internal static BoundingBox Bounds(IEnumerable<Shape> shapes){var b=BoundingBox.Empty;
  foreach(var s in shapes){foreach(var p in s.Points)b.Union(new BoundingBox(p,p));foreach(var c in s.Curves)b.Union(c.GetBoundingBox(true));}return b;
 }
}
}
