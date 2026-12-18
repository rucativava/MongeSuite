using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Rhino.Geometry;
namespace MongeSuite {
public sealed class MongeFold:SuitePreviewComponent {
 public MongeFold():base("Monge Fold","Fold","Fold everything shown by the Monge Projection components in this definition onto PHP. PFP folds around X towards negative Y: at 90 degrees (x,0,z) becomes (x,-z,0). PPP folds around Y onto PHP, or around Z onto PFP: at 90 degrees (0,y,z) becomes (y,0,z)."){}
 public override Guid ComponentGuid=>new Guid("bf71fe23-d8c7-4cff-9490-e533b4970549");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create(true));
 public override bool IsPreviewCapable=>true;
 readonly List<Shape> onPlane=new List<Shape>(),folded=new List<Shape>(),sources=new List<Shape>();
 int source=2;double angle=90;bool showPaths=true;
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddIntegerParameter("Source plane","Plane","2 = PFP (XZ) around X onto PHP; 3 = PPP (YZ) around Y onto PHP; 4 = PPP (YZ) around Z onto PFP",GH_ParamAccess.item,2);
  p.AddNumberParameter("Angle","Angle","Degrees from the original plane: 0 to 90",GH_ParamAccess.item,90);
  p.AddBooleanParameter("Rotation paths","Paths","Show the circular path of each point from its projection to the folded position",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){p.AddGenericParameter("Folded geometry","Folded","Projected wire geometry at the current rotation angle",GH_ParamAccess.list);}
 protected override IGH_Param MakeControl(int i){
  if(i==0){
   var list=new Grasshopper.Kernel.Special.GH_ValueList{ListMode=Grasshopper.Kernel.Special.GH_ValueListMode.DropDown};list.ListItems.Clear();
   list.ListItems.Add(new Grasshopper.Kernel.Special.GH_ValueListItem("PFP around X","2"){Selected=true});
   list.ListItems.Add(new Grasshopper.Kernel.Special.GH_ValueListItem("PPP around Y","3"));
   list.ListItems.Add(new Grasshopper.Kernel.Special.GH_ValueListItem("PPP around Z","4"));
   return list;
  }
  if(i!=1)return null;var s=Slider("Angle",90,0,90);s.Slider.DecimalPlaces=2;s.SetSliderValue(90);return s;
 }
 protected override void SolveInstance(IGH_DataAccess da){
  onPlane.Clear();folded.Clear();sources.Clear();
  da.GetData(0,ref source);da.GetData(1,ref angle);da.GetData(2,ref showPaths);
  if(source<2||source>4){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Source plane must be 2 (PFP around X), 3 (PPP around Y) or 4 (PPP around Z).");return;}
  if(!double.IsFinite(angle)||angle<0||angle>90){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Angle must be between 0 and 90 degrees.");return;}
  var doc=OnPingDocument();
  var projections=doc==null?new List<MongeProjection>():doc.Objects.OfType<MongeProjection>().Where(c=>!c.Locked).ToList();
  if(projections.Count==0){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"No Monge Projection component in this definition.");return;}
  var rotation=Rotation(angle);
  foreach(var shape in projections.SelectMany(c=>c.Originals)){
   var projected=ShapeTools.TransformShape(shape,ShapeTools.Projection(Math.Min(source,3)));
   sources.Add(shape);onPlane.Add(projected);folded.Add(ShapeTools.TransformShape(projected,rotation));
  }
  da.SetDataList(0,folded.SelectMany(s=>s.Objects));
 }
 // PFP folds towards negative Y, so the épura reads with the folded frontal projection on -Y.
 // PPP around Z turns towards +X: (0,y,z) -> (y,0,z).
 Transform Rotation(double degrees)=>Transform.Rotation((source==4?-1:1)*degrees*Math.PI/180,source==2?Vector3d.XAxis:source==3?Vector3d.YAxis:Vector3d.ZAxis,Point3d.Origin);
 public override BoundingBox ClippingBox {get{var b=ShapeTools.Bounds(onPlane);b.Union(ShapeTools.Bounds(folded));return b;}}
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;var style=SuiteAppearance.Find(this);
  var color=source==2?(style?.PFP??SuitePalette.PFP):(style?.PPP??SuitePalette.PPP);
  foreach(var l in ShapeTools.Labels(folded,sources,Math.Min(source,3),(source==2?"₂":"₃")+"′"))ShapeTools.Label(l.Item2,l.Item1,a,color,style);
  foreach(var s in folded)ShapeTools.Draw(s,a,color,style);
  if(!showPaths||!(style?.LinesFold??true)||angle<=0)return;
  // Arcs drawn as polylines so the projection line colour, width and pattern apply.
  int steps=Math.Max(2,(int)Math.Ceiling(angle/3));
  var stepRotations=Enumerable.Range(0,steps+1).Select(k=>Rotation(angle*k/steps)).ToArray();
  foreach(var s in onPlane)foreach(var p in ShapeTools.Samples(s)){
   var path=stepRotations.Select(r=>{var q=p;q.Transform(r);return q;}).ToArray();
   if(path[0].DistanceTo(path[steps])>1e-8)ShapeTools.GuidePath(path,a,style);
  }
 }
}
}
