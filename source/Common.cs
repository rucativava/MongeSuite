using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Display;
using Rhino.DocObjects;
using Rhino.Geometry;
[assembly: System.Reflection.AssemblyVersion("0.5.0.0")]
namespace MongeSuite {
public sealed class SuiteInfo:GH_AssemblyInfo {
 public override string Name=>"MongeSuite";
 internal const string VersionText="0.5.0";
 public override string Version=>VersionText;
 public override string Description=>"Projection, folding, shadows and sections for descriptive geometry (Monge method).";
 public override string AuthorName=>"Pedro Varela";
 public override string AuthorContact=>"";
 public override Guid Id=>new Guid("6be4f285-394e-452b-b1ed-e145f74a1900");
 public override Bitmap Icon=>SuiteIcon.Create(false);
}
internal static class SuiteIcon {
 // One dominant colour for every icon: black, keeping each pixel's transparency; light fills become grey.
 internal static Bitmap FlipX(Bitmap b){b.RotateFlip(RotateFlipType.RotateNoneFlipX);return b;}
 internal static Bitmap Mono(Bitmap source){
  var result=new Bitmap(source.Width,source.Height);
  for(int x=0;x<source.Width;x++)for(int y=0;y<source.Height;y++){
   var c=source.GetPixel(x,y);if(c.A==0)continue;
   double lum=(0.299*c.R+0.587*c.G+0.114*c.B)/255;int v=lum<0.6?0:(int)Math.Round((lum-0.6)/0.4*170);
   result.SetPixel(x,y,Color.FromArgb(c.A,v,v,v));
  }
  return result;
 }
 internal static Bitmap Create(bool fold)=>fold?FoldIcon():Create("projection");
 // Quarter-turn fold: the vertical plane (PFP) rotates 90 degrees down onto the horizontal one (PHP).
 static Bitmap FoldIcon(){var b=new Bitmap(24,24);using(var g=Graphics.FromImage(b)){
  g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;g.Clear(Color.Transparent);
  using(var plane=new Pen(Color.FromArgb(25,75,135),2))using(var arc=new Pen(Color.FromArgb(25,75,135),1.5f)){
   g.DrawLine(plane,4,3,4,19);g.DrawLine(plane,4,19,21,19);
   g.DrawArc(arc,-11,4,30,30,-90,90);
   g.FillPolygon(new SolidBrush(Color.FromArgb(25,75,135)),new[]{new PointF(19,14),new PointF(22.5f,14),new PointF(20.5f,18)});
  }}return b;}
 internal static Bitmap Create(string kind){
  if(kind=="plane"||kind=="hatch"){
   var icon=new Bitmap(24,24);using(var g=Graphics.FromImage(icon)){
    g.SmoothingMode=System.Drawing.Drawing2D.SmoothingMode.AntiAlias;g.Clear(Color.Transparent);
    var blue=Color.FromArgb(25,75,135);
    using(var pen=new Pen(blue,1.5f)){
     if(kind=="plane"){
      // Oblique plane with its horizontal trace on the ground line.
      var face=new[]{new PointF(3,19),new PointF(15,19),new PointF(21,4),new PointF(9,4)};
      using(var fill=new SolidBrush(Color.FromArgb(90,0,112,192)))g.FillPolygon(fill,face);
      g.DrawPolygon(pen,face);
      using(var trace=new Pen(blue,2.5f))g.DrawLine(trace,1,19,23,19);
     }else{
      // Closed outline with parallel hatch lines.
      g.SetClip(new System.Drawing.Rectangle(4,4,16,16));
      for(int k=-16;k<=16;k+=4)g.DrawLine(pen,4+k,20,20+k,4);
      g.ResetClip();g.DrawRectangle(pen,3,3,18,18);
     }
    }
   }return icon;
  }
 if(kind=="textstyle"||kind=="geometrystyle"||kind=="displaystyle"){
  var result=new Bitmap(24,24);using(var g=Graphics.FromImage(result)){
   g.Clear(Color.Transparent);using(var pen=new Pen(Color.FromArgb(25,75,135),2)){
    if(kind=="textstyle"){g.DrawRectangle(pen,2,2,19,19);g.DrawLine(pen,6,7,17,7);g.DrawLine(pen,11,7,11,17);}
    else if(kind=="geometrystyle"){g.DrawPolygon(pen,new[]{new System.Drawing.Point(3,8),new System.Drawing.Point(12,3),new System.Drawing.Point(21,8),new System.Drawing.Point(12,14)});g.DrawLine(pen,3,8,3,17);g.DrawLine(pen,3,17,12,22);g.DrawLine(pen,12,14,12,22);g.DrawLine(pen,12,22,21,17);g.DrawLine(pen,21,8,21,17);}
    else {g.DrawRectangle(pen,2,3,19,13);g.DrawLine(pen,11,17,11,21);g.DrawLine(pen,7,21,16,21);g.DrawLine(pen,7,7,17,7);g.DrawLine(pen,7,12,17,12);}
   }
  }return result;
 }

 string data=kind=="style"?"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAABT0lEQVR4nM1VsQ2DMBB8IoZgBq9giQm8AVEk+jSZhCY9UgRdSlcpkViBGdiCNHnn/X4bU0TKVXaAu7+z/wPwYxRHXq7qdqP7dep3vz8drchoBUar7PdFgapuN15tVbcbJTZaBY4klBI5ElnYJ6DfAYSxBRnyShF2Xry9K+LzO91TkcDBOvWFBeKCEI9D59bN+eYRx5A8ZDsvHinFOHQwDp1XAK8+cIA5Gq0c+fUxu+d0TYWa8y3qpOTEHPeLhub1dOujKFCAkqeiAfjmL51JMiIJUiz0GXVltHJXG4WcgJ2XaESBg0RktIfWqS9KqpZqLCmWHHjXFIWMVo5QAl5RKs7PEHH4DPiexoTEyU5GoAusNJY7Vi81WSAgTcxYVLmjwlP0JqkwxLhDDsmFOE0BvjlK0zU1WXcbLedvkL/HmyvpQAKPLrcIgIxriuCx/A3eXHvRx3Ha1v0AAAAASUVORK5CYII=":kind=="fold"?"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAABAElEQVR4nGNgGAUEACO6gIRd4n9KDHxxaD6KmSzYFC1d0k+W4dExhRhiTLgUs1WGM7BVhhM0lJA6nBYgG0AMwKUOpwW/2lcSZQmyutWyz4i3AF0zueoIBhGlgKAFMNcRiguYusPR7ijJnOY+wJoP0NPzalns4ugApg7FAkpzLjaAbCbNgwil3JCwS/zf3VWLoUhhciYDAwMDw4Pc6XgNg6mzXboTbi7cB+ixT8gQYgFKEK2WfYZhADbXK0zOxKuOYBxgM4BcdTgj+UHudKIswaauu6sW7gt4ZMDiIPSxFEahFfpYCs6GyRFSx8AAqXxQMho89pEiHDlFwOSIUjdsAAByy2d58d5x8AAAAABJRU5ErkJggg==":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAABVklEQVR4nOVVMU7DQBAcEMoboihu8wc3eYSVKIWvSUNJdAVIKajoSGElH6CxK0d5BI1/QEGbyOINNKaAPc6XXd8ZCRqmsde6m7mdXd8C/w7D6bIZTpdN6PqLEEI7LvIMqdImfnt+6uS48pEWecZurA47AECcoOkSaQkQsUQqCcUJGoDP5iyDPuS2CABWiLWIYHsdIszZJgqkSuP1+sXEE6V/lN1l7x2/KTBYLzBYL1BGNU6rmfkeJzfiHtGiIs8wcWrw/vWeKo3qsMNpNcP8ODIiVIPgDIo8QxnVovfj7d6QcuReAQ52ZxHKqBbXd7YpR7x5vAfw7bt08iCBVGmU0eeTiAkUUx0qgYO1KFW6ReqSc5A66SwD97Tz4wgbD7lrm41WBvR73949gHtyoDa1hWyI16x9ZUsWccLujSoWmRaGTi9pJngnmi1CmdDJfdOsN/rO4z/BBwgdlNrpagVQAAAAAElFTkSuQmCC";
 using(var stream=new System.IO.MemoryStream(Convert.FromBase64String(data)))
 using(var bitmap=new Bitmap(stream))return new Bitmap(bitmap);
 }
}
internal static class SuitePalette {
 internal static readonly Color PHP=Color.FromArgb(0,112,192);
 internal static readonly Color PFP=Color.FromArgb(0,176,80);
 internal static readonly Color PPP=Color.FromArgb(192,0,0);
}
// Grasshopper sorts sub-categories alphabetically; leading spaces put them in teaching order.
internal static class Tabs {
 internal const string Suite="MongeSuite";
 internal const string Projection="    Projection",Shadows="   Shadows",Sections="  Sections",Utilities=" Utilities",Style="Style";
}
// One failing preview must not stop Grasshopper from drawing the other components.
internal static class PreviewGuard {
 static readonly HashSet<Guid> reported=new HashSet<Guid>();
 internal static void Run(GH_Component owner,Action draw){
  try{draw();}
  catch(Exception e){
   if(!reported.Add(owner.InstanceGuid))return;
   owner.AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Preview failed: "+e.GetType().Name+": "+e.Message);
   Rhino.RhinoApp.WriteLine("MongeSuite "+owner.Name+" preview error: "+e);
  }
 }
}
internal sealed class Shape {
 internal string Name;
 internal readonly List<Point3d> Points=new List<Point3d>();
 internal readonly List<Curve> Curves=new List<Curve>();
 internal Point3d Anchor=>Points.Count>0?Points[0]:Curves.Count>0?Curves[0].PointAtNormalizedLength(.5):Point3d.Unset;
 internal IEnumerable<object> Objects=>Points.Cast<object>().Concat(Curves.Cast<object>());
}
internal static class ShapeTools {
 internal static double MarkerDiameter(SuiteAppearance style)=>style?.PointDiameter??50;
 internal static int MarkerStroke(double diameter)=>Math.Max(1,(int)Math.Round(diameter*0.7/8.0,MidpointRounding.AwayFromZero));
 internal static string ProjectionLabel(string name,int plane)=>string.IsNullOrWhiteSpace(name)?"":name.Trim()+new[]{"₁","₂","₃"}[plane-1];
 internal static Point3d[] ProfileLines(Point3d point){
  var p=Project(point,3);return new[]{p,new Point3d(0,point.Y,0),p,new Point3d(0,0,point.Z)};
 }
 internal static Point3d[] EpureLine(Point3d point,int plane){
  // Orthographic projector traces end at X; folding belongs to Monge Fold.
  return new[]{Project(point,plane),new Point3d(point.X,0,0)};
 }
 internal static bool VisibleProjection(int role,int plane,bool php,bool pfp,bool ppp)=>
  role==0?(plane==1?php:plane==2?pfp:ppp):role==plane;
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
 internal static IEnumerable<Point3d> StraightSamples(Point3d start,Point3d end){yield return start;yield return end;}
 internal static IEnumerable<Point3d> UniqueSamples(IEnumerable<Point3d> candidates){
  var seen=new List<Point3d>();foreach(var point in candidates){
   if(!point.IsValid||seen.Any(p=>p.DistanceTo(point)<1e-7))continue;
   seen.Add(point);yield return point;if(seen.Count>=64)yield break;
  }
 }
 static IEnumerable<Point3d> SampleCandidates(Shape shape){
  foreach(var point in shape.Points.Take(50))yield return point;
  foreach(var curve in shape.Curves.Take(25)){
   if(curve.IsLinear(1e-7)){foreach(var point in StraightSamples(curve.PointAtStart,curve.PointAtEnd))yield return point;continue;}
   Polyline polyline;if(curve.TryGetPolyline(out polyline)){foreach(var point in polyline)yield return point;continue;}
   for(int i=0;i<=4;i++)yield return curve.PointAtNormalizedLength(i/4.0);
  }
 }
 internal static IEnumerable<Point3d> Samples(Shape shape)=>UniqueSamples(SampleCandidates(shape));
 internal static void Draw(Shape s,IGH_PreviewArgs a,Color color,SuiteAppearance style=null){
  foreach(var c in s.Curves)a.Display.DrawCurve(c,color,Math.Max(1,style?.CurveWidth??2));
  int mode=style?.Markers??0;double diameter=MarkerDiameter(style);
  if(mode!=2)foreach(var p in s.Points){
   if(mode==1){a.Display.DrawPoint(p,PointStyle.RoundSimple,(float)(diameter/2),color);continue;}
   double scale;if(!a.Viewport.GetWorldToScreenScale(p,out scale)||scale<=0)continue;
   double half=diameter/(2*Math.Sqrt(2)*scale);
   var dx=a.Viewport.CameraX*half;var dy=a.Viewport.CameraY*half;int stroke=MarkerStroke(diameter);
   a.Display.DrawLine(p-dx-dy,p+dx+dy,color,stroke);
   a.Display.DrawLine(p-dx+dy,p+dx-dy,color,stroke);
  }
 }
 internal static void Label(string name,Point3d at,IGH_PreviewArgs a,Color color,SuiteAppearance style=null,bool forceColour=false){
  if(style!=null&&!style.Labels)return;
  if(string.IsNullOrWhiteSpace(name)||!at.IsValid)return;
  double scale;if(!a.Viewport.GetWorldToScreenScale(at,out scale)||scale<=0)return;
  double offset=style?.TextOffset??7;var p=at+a.Viewport.CameraX*(offset/scale)+a.Viewport.CameraY*(offset/scale);
  a.Display.Draw3dText(name,color,new Plane(p,a.Viewport.CameraX,a.Viewport.CameraY),(style?.TextSize??20)/scale,style?.Font??"Arial",false,false,TextHorizontalAlignment.Left,TextVerticalAlignment.Bottom);
 }

 internal static IEnumerable<Line> GuideSegments(Point3d[] path,int pattern,double scale){
  if(path==null||path.Length<2||scale<=0||!double.IsFinite(scale))yield break;
  double total=0;for(int i=1;i<path.Length;i++)total+=path[i-1].DistanceTo(path[i]);
  if(total<=1e-9)yield break;
  if(pattern==0){for(int i=1;i<path.Length;i++)if(path[i-1].DistanceTo(path[i])>1e-9)yield return new Line(path[i-1],path[i]);yield break;}
  double step=Math.Max((pattern==1?12:5)/scale,total/2000),dash=step*(pattern==1?7.0/12:1.2/5),distance=0;
  for(int i=1;i<path.Length;i++){
   Point3d p=path[i-1],q=path[i];double length=p.DistanceTo(q),used=0;
   if(length<=1e-9)continue;
   while(used<length-1e-9){
    double phase=distance%step;if(step-phase<1e-9)phase=0;
    bool draw=phase<dash-1e-9;double remaining=(draw?dash:step)-phase;
    double take=Math.Min(remaining,length-used);if(take<=1e-9)break;
    if(draw)yield return new Line(p+(q-p)*(used/length),p+(q-p)*((used+take)/length));
    used+=take;distance+=take;
   }
  }
 }
 internal static void GuidePath(Point3d[] path,IGH_PreviewArgs args,SuiteAppearance style){
  if(path.Length<2)return;double scale;
  if(!args.Viewport.GetWorldToScreenScale(path[path.Length/2],out scale)||scale<=0)return;
  foreach(var line in GuideSegments(path,style?.Pattern??0,scale))args.Display.DrawLine(line.From,line.To,style?.LineColour??Color.Black,Math.Max(1,style?.LineWidth??1));
 }
 internal static void Guide(Point3d p,Point3d q,IGH_PreviewArgs args,SuiteAppearance style)=>GuidePath(new[]{p,q},args,style);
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
