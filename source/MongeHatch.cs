using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Rhino.Geometry;
namespace MongeSuite {
public sealed class MongeHatch:GH_Component {
 public MongeHatch():base("Monge Hatch","Hatch","Hatch the inside of closed planar polylines or curves. Coplanar curves are hatched together, so inner curves become holes.",Tabs.Suite,Tabs.Utilities){}
 public override Guid ComponentGuid=>new Guid("b935ac4a-303e-41a0-94cb-5a3127d4aa09");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("hatch"));
 public override bool IsPreviewCapable=>true;
 readonly List<Line> hatch=new List<Line>();readonly List<Curve> outlines=new List<Curve>();
 Color colour=Color.FromArgb(70,70,70);int width=1;bool outline=true;
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddCurveParameter("Curves","C","Closed planar polylines or curves",GH_ParamAccess.list);
  p.AddNumberParameter("Hatch angle","Angle","Hatch direction in degrees, measured in the curve's plane from the linha de terra (X axis)",GH_ParamAccess.item,45);
  p.AddNumberParameter("Hatch spacing","Spacing","Distance between hatch lines, in model units",GH_ParamAccess.item,0.5);
  p.AddIntegerParameter("Hatch width","Width","Hatch line thickness in pixels",GH_ParamAccess.item,1);
  p.AddColourParameter("Hatch colour","Colour","Hatch and outline colour",GH_ParamAccess.item,Color.FromArgb(70,70,70));
  p.AddBooleanParameter("Outline","Outline","Draw the boundary curves too",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){p.AddLineParameter("Hatch","Hatch","Hatch lines",GH_ParamAccess.list);}
 protected override void SolveInstance(IGH_DataAccess da){
  hatch.Clear();outlines.Clear();var curves=new List<Curve>();double angle=45,spacing=.5;
  if(!da.GetDataList(0,curves))return;da.GetData(1,ref angle);da.GetData(2,ref spacing);da.GetData(3,ref width);da.GetData(4,ref colour);da.GetData(5,ref outline);
  if(!(spacing>0)||width<1){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Spacing and width must be positive.");return;}
  double tol=ShapeTools.Tolerance;var groups=new List<Tuple<Plane,List<Curve>>>();
  foreach(var c in curves){
   if(c==null||!c.IsClosed||!c.TryGetPlane(out var plane,tol)){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Skipped a curve that is not closed and planar.");continue;}
   outlines.Add(c);
   var group=groups.FirstOrDefault(g=>g.Item1.ZAxis.IsParallelTo(plane.ZAxis,1e-3)!=0&&Math.Abs(g.Item1.DistanceTo(plane.Origin))<=tol);
   if(group==null)groups.Add(Tuple.Create(Regions.FacePlane(Brep.CreatePlanarBreps(c,tol)?.FirstOrDefault(),out var aligned)?aligned:plane,new List<Curve>{c}));
   else group.Item2.Add(c);
  }
  foreach(var g in groups)hatch.AddRange(Regions.Hatch(g.Item2,g.Item1,angle,spacing));
  da.SetDataList(0,hatch);
 }
 public override BoundingBox ClippingBox{get{var b=BoundingBox.Empty;foreach(var c in outlines)b.Union(c.GetBoundingBox(false));return b;}}
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  foreach(var l in hatch)a.Display.DrawLine(l,colour,width);
  if(outline)foreach(var c in outlines)a.Display.DrawCurve(c,colour,width+1);
 }
}
}
