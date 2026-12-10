using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Geometry;
namespace MongeSuite {
public sealed class MongeProjection:GH_Component {
 public MongeProjection():base("Monge Projection","Projection","Project mixed Rhino geometry to PHP (XY), PFP (XZ) and PPP (YZ). Match one name to each geometry. Points whose projections coincide are labelled A₁ ≡ B₁, nearest to the observer first.","MongeSuite","Projection"){}
 public override Guid ComponentGuid=>new Guid("8426066b-ac88-482b-a321-603b11202c52");
 protected override Bitmap Icon=>SuiteIcon.Create(false);
 public override bool IsPreviewCapable=>true;
 readonly List<Shape> originals=new List<Shape>();
 readonly List<Shape>[] projected={new List<Shape>(),new List<Shape>(),new List<Shape>()};
 bool lines=true;
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddGenericParameter("Geometry","G","Mixed points, lines, curves, meshes, surfaces or Breps",GH_ParamAccess.list);
  p.AddTextParameter("Names","N","One name per input geometry, in the same order (e.g. A, r, alpha)",GH_ParamAccess.list);
  p.AddBooleanParameter("Projection lines","Lines","Draw orthogonal lines to all three projection planes",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddGenericParameter("PHP (XY)","PHP","Projected point and wire geometry in plane 1",GH_ParamAccess.list);
  p.AddGenericParameter("PFP (XZ)","PFP","Projected point and wire geometry in plane 2",GH_ParamAccess.list);
  p.AddGenericParameter("PPP (YZ)","PPP","Projected point and wire geometry in plane 3",GH_ParamAccess.list);
  p.AddGenericParameter("Source geometry","Source","Original geometry in the same order as Names; connect to Monge Fold",GH_ParamAccess.list);
  p.AddTextParameter("Names","N","Original names in the same order as Source geometry",GH_ParamAccess.list);
 }
 protected override void SolveInstance(IGH_DataAccess da){
  originals.Clear();foreach(var list in projected)list.Clear();
  var geometry=new List<IGH_Goo>();var names=new List<string>();
  if(!da.GetDataList(0,geometry))return;da.GetDataList(1,names);da.GetData(2,ref lines);
  if(names.Count!=geometry.Count)AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Provide exactly one name per geometry; unnamed geometry is still projected.");
  var forwarded=new List<IGH_Goo>();
  for(int i=0;i<geometry.Count;i++){
   var s=ShapeTools.Parse(ShapeTools.Value(geometry[i]),i<names.Count?names[i]:"");
   if(s.Points.Count==0&&s.Curves.Count==0){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Item "+(i+1)+" is not a supported Rhino geometry.");continue;}
   originals.Add(s);forwarded.Add(geometry[i]);
   for(int j=0;j<3;j++)projected[j].Add(ShapeTools.TransformShape(s,ShapeTools.Projection(j+1)));
  }
  for(int j=0;j<3;j++)da.SetDataList(j,projected[j].SelectMany(s=>s.Objects));
  da.SetDataList(3,forwarded);da.SetDataList(4,originals.Select(s=>s.Name));
 }
 public override BoundingBox ClippingBox {get{var b=ShapeTools.Bounds(originals);foreach(var s in projected)b.Union(ShapeTools.Bounds(s));return b;}}
 public override void DrawViewportWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  Color[] color={Color.FromArgb(23,114,182),Color.FromArgb(190,70,58),Color.FromArgb(54,143,115)};
  for(int j=0;j<3;j++){
   foreach(var s in projected[j])ShapeTools.Draw(s,a,color[j]);
   foreach(var l in ShapeTools.Labels(projected[j],originals,j+1,new[]{"₁","₂","₃"}[j]))ShapeTools.Label(l.Item2,l.Item1,a,color[j]);
  }
  if(lines)foreach(var s in originals)foreach(var p in ShapeTools.Samples(s))for(int j=1;j<=3;j++){
   var q=ShapeTools.Project(p,j);if(p.DistanceTo(q)>1e-8)a.Display.DrawLine(p,q,Color.Gray,1);
  }
 }
}
}
