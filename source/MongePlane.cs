using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Rhino.Display;
using Rhino.Geometry;
using Rhino.Geometry.Intersect;
namespace MongeSuite {
public sealed class MongePlane:GH_Component {
 public MongePlane():base("Monge Plane","Plane","Show a plane as a surface in the chosen dihedra, with its horizontal (h) and frontal (f) traces. 1st dihedron: Y >= 0, Z >= 0; 2nd: Y <= 0, Z >= 0; 3rd: Y <= 0, Z <= 0; 4th: Y >= 0, Z <= 0.",Tabs.Suite,Tabs.Utilities){}
 public override Guid ComponentGuid=>new Guid("c121a89d-ab7f-42c9-a1f9-37fd032bb611");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("plane"));
 public override bool IsPreviewCapable=>true;
 readonly List<Brep> surfaces=new List<Brep>();
 Line h=Line.Unset,f=Line.Unset;string name="";Color colour=Color.FromArgb(0,112,192);double transparency=.6;
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddPlaneParameter("Plane","P","Plane to show",GH_ParamAccess.item);
  p.AddTextParameter("Name","N","Plane name, e.g. α. Traces are labelled hα and fα",GH_ParamAccess.item,"α");
  p.AddNumberParameter("Size","Size","Extent of the surface in each direction from the plane origin, in model units",GH_ParamAccess.item,20);
  p.AddBooleanParameter("1st dihedron","D1","Show the plane in the 1st dihedron (Y >= 0, Z >= 0)",GH_ParamAccess.item,true);
  p.AddBooleanParameter("2nd dihedron","D2","Show the plane in the 2nd dihedron (Y <= 0, Z >= 0)",GH_ParamAccess.item,false);
  p.AddBooleanParameter("3rd dihedron","D3","Show the plane in the 3rd dihedron (Y <= 0, Z <= 0)",GH_ParamAccess.item,false);
  p.AddBooleanParameter("4th dihedron","D4","Show the plane in the 4th dihedron (Y >= 0, Z <= 0)",GH_ParamAccess.item,false);
  p.AddColourParameter("Colour","Colour","Surface and trace colour",GH_ParamAccess.item,Color.FromArgb(0,112,192));
  p.AddNumberParameter("Transparency","Transparency","0 opaque to 1 invisible",GH_ParamAccess.item,.6);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddBrepParameter("Surfaces","S","Plane surface in each shown dihedron",GH_ParamAccess.list);
  p.AddLineParameter("Horizontal trace","h","Trace on PHP (Z = 0), limited to the shown dihedra",GH_ParamAccess.item);
  p.AddLineParameter("Frontal trace","f","Trace on PFP (Y = 0), limited to the shown dihedra",GH_ParamAccess.item);
 }
 // Dihedron k (1..4) as a box: sign of Y and Z.
 static readonly int[] SignY={1,-1,-1,1},SignZ={1,1,-1,-1};
 protected override void SolveInstance(IGH_DataAccess da){
  surfaces.Clear();h=Line.Unset;f=Line.Unset;
  var plane=Plane.Unset;double size=20;var show=new bool[4];
  if(!da.GetData(0,ref plane))return;da.GetData(1,ref name);da.GetData(2,ref size);
  for(int k=0;k<4;k++)da.GetData(3+k,ref show[k]);
  da.GetData(7,ref colour);da.GetData(8,ref transparency);
  if(!plane.IsValid||!(size>0)){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Plane must be valid and Size positive.");return;}
  if(!(transparency>=0&&transparency<=1)){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Transparency must be between 0 and 1.");return;}
  double x0=plane.Origin.X;double tol=ShapeTools.Tolerance;
  for(int k=0;k<4;k++){
   if(!show[k])continue;
   var box=new BoundingBox(new Point3d(x0-size,Math.Min(0,SignY[k]*size),Math.Min(0,SignZ[k]*size)),new Point3d(x0+size,Math.Max(0,SignY[k]*size),Math.Max(0,SignZ[k]*size)));
   var polygon=Section(plane,box);
   if(polygon.Count<3)continue;
   var breps=Brep.CreatePlanarBreps(new PolylineCurve(polygon),tol);
   if(breps!=null)surfaces.AddRange(breps);
  }
  // h is shared by dihedra 1|4 (Y >= 0) and 2|3 (Y <= 0); f by 1|2 (Z >= 0) and 3|4 (Z <= 0).
  h=Trace(plane,Plane.WorldXY,new BoundingBox(new Point3d(x0-size,(show[1]||show[2])?-size:0,-tol),new Point3d(x0+size,(show[0]||show[3])?size:0,tol)),show.Any(s=>s));
  f=Trace(plane,Plane.WorldZX,new BoundingBox(new Point3d(x0-size,-tol,(show[2]||show[3])?-size:0),new Point3d(x0+size,tol,(show[0]||show[1])?size:0)),show.Any(s=>s));
  da.SetDataList(0,surfaces);
  if(h.IsValid)da.SetData(1,h);
  if(f.IsValid)da.SetData(2,f);
 }
 // Convex polygon where the plane cuts the box.
 internal static List<Point3d> Section(Plane plane,BoundingBox box){
  var points=new List<Point3d>();
  foreach(var edge in box.GetEdges()){
   if(!Intersection.LinePlane(edge,plane,out double t)||t<-1e-9||t>1+1e-9)continue;
   var p=edge.PointAt(t);if(points.All(q=>q.DistanceTo(p)>1e-7))points.Add(p);
  }
  if(points.Count<3)return new List<Point3d>();
  var c=new Point3d(points.Average(p=>p.X),points.Average(p=>p.Y),points.Average(p=>p.Z));
  points=points.OrderBy(p=>{plane.ClosestParameter(p,out double u,out double v);plane.ClosestParameter(c,out double cu,out double cv);return Math.Atan2(v-cv,u-cu);}).ToList();
  points.Add(points[0]);return points;
 }
 static Line Trace(Plane plane,Plane projection,BoundingBox region,bool any){
  if(!any||!Intersection.PlanePlane(plane,projection,out Line line))return Line.Unset;
  if(!Intersection.LineBox(line,region,1e-9,out Interval range))return Line.Unset;
  var trace=new Line(line.PointAt(range.Min),line.PointAt(range.Max));
  return trace.Length>1e-9?trace:Line.Unset;
 }
 public override BoundingBox ClippingBox{get{var b=BoundingBox.Empty;foreach(var s in surfaces)b.Union(s.GetBoundingBox(false));
  if(h.IsValid)b.Union(h.BoundingBox);if(f.IsValid)b.Union(f.BoundingBox);return b;}}
 public override void DrawViewportMeshes(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawMeshes(a));
 void DrawMeshes(IGH_PreviewArgs a){
  if(Hidden||Locked||MongeProjection.ViewRole(a)!=0)return;
  var material=new DisplayMaterial(colour,transparency);
  foreach(var s in surfaces)a.Display.DrawBrepShaded(s,material);
 }
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  var style=SuiteAppearance.Find(this);int role=MongeProjection.ViewRole(a);int width=Math.Max(1,style?.CurveWidth??2);
  // Each orthographic view shows the trace that lies in its own plane; perspective shows both.
  if(h.IsValid&&(role==0||role==1)){a.Display.DrawLine(h,colour,width);ShapeTools.Label(Label("h"),h.PointAt(.5),a,colour,style);}
  if(f.IsValid&&(role==0||role==2)){a.Display.DrawLine(f,colour,width);ShapeTools.Label(Label("f"),f.PointAt(.5),a,colour,style);}
  if(role==0)foreach(var s in surfaces)a.Display.DrawBrepWires(s,colour,0);
 }
 string Label(string trace)=>string.IsNullOrWhiteSpace(name)?"":trace+name.Trim();
}
}
