using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Geometry;
namespace MongeSuite {
public sealed class MongeProjection:GH_Component {
 public MongeProjection():base("Monge Projection","Projection","Project mixed Rhino geometry to PHP (XY), PFP (XZ) and PPP (YZ). Match one name to each geometry. Points whose projections coincide are labelled A₁ ≡ B₁, nearest to the observer first.",Tabs.Suite,Tabs.Projection){}
 public override Guid ComponentGuid=>new Guid("8426066b-ac88-482b-a321-603b11202c52");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create(false));
 public override bool IsPreviewCapable=>true;
 readonly List<Shape> originals=new List<Shape>();
 readonly List<Shape>[] projected={new List<Shape>(),new List<Shape>(),new List<Shape>()};
 bool lines=true;
 internal IReadOnlyList<Shape> Originals=>originals;
 // Monge Fold reads Originals and has no wires to this component, so refresh it after each solve.
 protected override void AfterSolveInstance(){
  base.AfterSolveInstance();var doc=OnPingDocument();
  doc?.ScheduleSolution(1,d=>{foreach(var f in d.Objects.OfType<MongeFold>())f.ExpireSolution(false);});
 }
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddGenericParameter("Geometry","G","Mixed points, lines, curves, meshes, surfaces or Breps",GH_ParamAccess.list);
  p.AddTextParameter("Names","N","Optional: one name per input geometry, in the same order (e.g. A, r, alpha). Empty names draw without labels; to name the vertices of a polygon, add its vertices as points with their names",GH_ParamAccess.list);
  p[1].Optional=true;
  p.AddBooleanParameter("Projection lines","Lines","Draw orthogonal lines to all three projection planes",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddGenericParameter("PHP (XY)","PHP","Projected point and wire geometry in plane 1",GH_ParamAccess.list);
  p.AddGenericParameter("PFP (XZ)","PFP","Projected point and wire geometry in plane 2",GH_ParamAccess.list);
  p.AddGenericParameter("PPP (YZ)","PPP","Projected point and wire geometry in plane 3",GH_ParamAccess.list);
  p.AddGenericParameter("Source geometry","Source","Original geometry in the same order as Names; connect to Monge Fold",GH_ParamAccess.list);
  p.AddTextParameter("Names","N","Original names in the same order as Source geometry",GH_ParamAccess.list);
 }
 public override bool Read(GH_IO.Serialization.GH_IReader reader){bool ok=base.Read(reader);if(Params.Input.Count>1)Params.Input[1].Optional=true;return ok;}
 protected override void SolveInstance(IGH_DataAccess da){
  originals.Clear();foreach(var list in projected)list.Clear();
  var geometry=new List<IGH_Goo>();var names=new List<string>();
  if(!da.GetDataList(0,geometry))return;da.GetDataList(1,names);da.GetData(2,ref lines);
  if(names.Count>geometry.Count)AddRuntimeMessage(GH_RuntimeMessageLevel.Remark,"More names than geometry; extra names are ignored.");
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
 internal static int ViewRole(IGH_PreviewArgs args){
  if(!args.Viewport.IsParallelProjection)return 0;
  var d=args.Viewport.CameraDirection;
  return Math.Abs(d.Z)>.999?1:Math.Abs(d.Y)>.999?2:Math.Abs(d.X)>.999?3:0;
 }
 public override BoundingBox ClippingBox {get{var b=ShapeTools.Bounds(originals);foreach(var s in projected)b.Union(ShapeTools.Bounds(s));return b;}}
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  var style=SuiteAppearance.Find(this);
  Color[] color=style!=null?new[]{style.PHP,style.PFP,style.PPP}:new[]{SuitePalette.PHP,SuitePalette.PFP,SuitePalette.PPP};
  // Orthographic views show only their own plane, so PPP stays out of the PHP/PFP double projection.
  int role=ViewRole(a);
  bool[] show=Enumerable.Range(1,3).Select(plane=>ShapeTools.VisibleProjection(role,plane,style?.PerspectivePHP??true,style?.PerspectivePFP??true,style?.PerspectivePPP??false)).ToArray();
  if(role==0&&(style?.Original??true))foreach(var s in originals){
   var colour=style?.OriginalColour??Color.Black;ShapeTools.Draw(s,a,colour,style);ShapeTools.Label(s.Name,s.Anchor,a,colour,style);
  }
  for(int j=0;j<3;j++)if(show[j]){
   foreach(var s in projected[j])ShapeTools.Draw(s,a,color[j],style);
   foreach(var l in ShapeTools.Labels(projected[j],originals,j+1,new[]{"₁","₂","₃"}[j]))ShapeTools.Label(l.Item2,l.Item1,a,color[j],style);
  }
  if(role==3)foreach(var s in originals){
   // J1 on the Y axis next to J3 in the profile view.
   var j1=ShapeTools.TransformShape(s,ShapeTools.Projection(3)*ShapeTools.Projection(1));
   ShapeTools.Draw(j1,a,color[0],style);ShapeTools.Label(ShapeTools.ProjectionLabel(s.Name,1),j1.Anchor,a,color[0],style);
  }
  if(role==0&&lines&&(style?.ProjectionLines??true))foreach(var s in originals)foreach(var p in ShapeTools.Samples(s))for(int j=1;j<=3;j++)if(show[j-1]){
   var q=ShapeTools.Project(p,j);if(p.DistanceTo(q)>1e-8)ShapeTools.Guide(p,q,a,style);
  }
  if(role==3&&(style?.LinesPPP??true))foreach(var s in originals)foreach(var p in ShapeTools.Samples(s)){
   var seg=ShapeTools.ProfileLines(p);for(int i=0;i<seg.Length;i+=2)if(seg[i].DistanceTo(seg[i+1])>1e-8)ShapeTools.Guide(seg[i],seg[i+1],a,style);
  }
  if((role==1&&(style?.LinesPHP??true))||(role==2&&(style?.LinesPFP??true)))foreach(var s in originals)foreach(var p in ShapeTools.Samples(s)){
   var e=ShapeTools.EpureLine(p,role);if(e[0].DistanceTo(e[1])>1e-8)ShapeTools.Guide(e[0],e[1],a,style);
  }
 }
}
}
