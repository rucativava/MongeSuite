using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Geometry;
namespace MongeSuite {
// 0.2.x Fold with Geometry/Names inputs, kept hidden so older definitions still open.
public sealed class LegacyMongeFold:GH_Component {
 public override GH_Exposure Exposure=>GH_Exposure.hidden;
 public LegacyMongeFold():base("Monge Fold (0.2)","Fold","Fold the PFP or PPP projection onto PHP. At 90 degrees the PFP lies on negative Y: (x,0,z) becomes (x,-z,0). Use one component for each rotation.",Tabs.Suite,Tabs.Projection){}
 public override Guid ComponentGuid=>new Guid("027ab25e-9781-4811-bef4-75968fddfe7e");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create(true));
 public override bool IsPreviewCapable=>true;
 readonly List<Shape> originals=new List<Shape>(),folded=new List<Shape>(),sources=new List<Shape>();
 int source=2;double angle=90;bool showPaths=true;
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddGenericParameter("Geometry","G","Connect Source geometry from Monge Projection, or mixed Rhino geometry",GH_ParamAccess.list);
  p.AddTextParameter("Names","N","One name per input geometry",GH_ParamAccess.list);
  p.AddIntegerParameter("Source plane","Plane","2 = PFP (XZ), around X; 3 = PPP (YZ), around Y",GH_ParamAccess.item,2);
  p.AddNumberParameter("Angle","Angle","Degrees from original plane: 0 to 90",GH_ParamAccess.item,90);
  p.AddBooleanParameter("Rotation paths","Paths","Show a path from the initial projection to the folded position",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){p.AddGenericParameter("Folded geometry","Folded","Projected wire geometry at the current rotation angle",GH_ParamAccess.list);}
 protected override void SolveInstance(IGH_DataAccess da){
  originals.Clear();folded.Clear();sources.Clear();var geometry=new List<IGH_Goo>();var names=new List<string>();
  if(!da.GetDataList(0,geometry))return;da.GetDataList(1,names);
  da.GetData(2,ref source);da.GetData(3,ref angle);da.GetData(4,ref showPaths);
  if(source!=2&&source!=3){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Source plane must be 2 (PFP) or 3 (PPP).");return;}
  if(!double.IsFinite(angle)||angle<0||angle>90){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Angle must be between 0 and 90 degrees.");return;}
  if(names.Count!=geometry.Count)AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Provide one name per geometry.");
  var rotation=Rotation();
  for(int i=0;i<geometry.Count;i++){
   var s=ShapeTools.Parse(ShapeTools.Value(geometry[i]),i<names.Count?names[i]:"");
   if(s.Points.Count==0&&s.Curves.Count==0)continue;
   var onPlane=ShapeTools.TransformShape(s,ShapeTools.Projection(source));
   sources.Add(s);originals.Add(onPlane);folded.Add(ShapeTools.TransformShape(onPlane,rotation));
  }
  da.SetDataList(0,folded.SelectMany(s=>s.Objects));
 }
 // PFP folds towards negative Y, so the épura reads with the folded frontal projection on -Y.
 Transform Rotation()=>Transform.Rotation(angle*Math.PI/180,
  source==2?Vector3d.XAxis:Vector3d.YAxis,Point3d.Origin);
 public override BoundingBox ClippingBox {get{var b=ShapeTools.Bounds(originals);b.Union(ShapeTools.Bounds(folded));return b;}}
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;var style=SuiteAppearance.Find(this);
  var color=source==2?(style?.PFP??SuitePalette.PFP):(style?.PPP??SuitePalette.PPP);
  var rotation=Rotation();
  foreach(var l in ShapeTools.Labels(folded,sources,source,(source==2?"₂":"₃")+"′"))ShapeTools.Label(l.Item2,l.Item1,a,color,style);
  for(int i=0;i<folded.Count;i++){
   ShapeTools.Draw(folded[i],a,color,style);
   if(showPaths&&(style?.LinesFold??true))foreach(var p in ShapeTools.Samples(originals[i])){
    var q=p;q.Transform(rotation);if(p.DistanceTo(q)>1e-8)ShapeTools.Guide(p,q,a,style);
   }
  }
 }
}
}
