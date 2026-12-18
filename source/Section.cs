using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Rhino.Display;
using Rhino.Geometry;
using Rhino.Geometry.Intersect;
namespace MongeSuite {
// Secção e truncagem: parte de um sólido de um lado de um plano, ou entre dois planos.
public sealed class MongeSection:GH_Component {
 public MongeSection():base("Monge Section","Section","Cut a solid with a plane and keep one side, or keep the part between two planes (truncagem). Outputs the section figure.",Tabs.Suite,Tabs.Sections){}
 public override Guid ComponentGuid=>new Guid("d41b6e2a-9c73-4b58-a0f1-2e6c8d9b7a35");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(Icons.Section());
 public override GH_Exposure Exposure=>GH_Exposure.primary;
 readonly List<Brep> kept=new List<Brep>(),removed=new List<Brep>(),faces=new List<Brep>();
 readonly List<Curve> section=new List<Curve>();bool showRemoved=true;
 // Old files can store Optional=false; keep this input optional when reading them.
 public override bool Read(GH_IO.Serialization.GH_IReader reader){bool ok=base.Read(reader);Params.Input[3].Optional=true;return ok;}
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddGenericParameter("Solid","S","Solid to cut (Brep, extrusion, box or closed mesh)",GH_ParamAccess.item);
  p.AddPlaneParameter("Plane","P","Section plane",GH_ParamAccess.item);
  p.AddBooleanParameter("Flip","Flip","False keeps the side opposite to the plane normal (below a horizontal plane); true keeps the other side",GH_ParamAccess.item,false);
  p.AddPlaneParameter("Second plane","P2","Optional second plane: keeps only the part between both planes",GH_ParamAccess.item);
  p[3].Optional=true;
  p.AddBooleanParameter("Flip second","Flip2","Side kept by the second plane, as Flip",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Show removed","Removed","Draw the removed part as thin wires",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddBrepParameter("Kept solid","Kept","Part of the solid that remains, closed by the section",GH_ParamAccess.list);
  p.AddBrepParameter("Removed part","Removed","Part of the solid cut away",GH_ParamAccess.list);
  p.AddCurveParameter("Section","Sec","Section figure outline on each plane",GH_ParamAccess.list);
  p.AddBrepParameter("Section face","Face","Section figure as a planar surface",GH_ParamAccess.list);
 }
 protected override void SolveInstance(IGH_DataAccess da){
  kept.Clear();removed.Clear();faces.Clear();section.Clear();
  Grasshopper.Kernel.Types.IGH_Goo goo=null;if(!da.GetData(0,ref goo))return;
  var brep=Solids.ToBrep(ShapeTools.Value(goo));
  if(brep==null||!brep.IsSolid){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Connect a closed solid.");return;}
  Solids.Outward(brep);
  Plane p1=Plane.Unset,p2=Plane.Unset;bool f1=false,f2=true;
  if(!da.GetData(1,ref p1)||!p1.IsValid)return;
  da.GetData(2,ref f1);bool two=da.GetData(3,ref p2)&&p2.IsValid;da.GetData(4,ref f2);da.GetData(5,ref showRemoved);
  var cutters=new List<Plane>{Keep(p1,f1)};if(two)cutters.Add(Keep(p2,f2));
  var current=new List<Brep>{brep};
  foreach(var c in cutters){
   var next=new List<Brep>();
   foreach(var b in current){
    next.AddRange(Cut(b,c,out bool inside));
    var flipped=c;flipped.Flip();removed.AddRange(Cut(b,flipped,out _));
   }
   current=next;
  }
  kept.AddRange(current);
  double tol=ShapeTools.Tolerance;
  foreach(var c in cutters)foreach(var b in kept){
   if(!Intersection.BrepPlane(b,c,tol,out var curves,out _)||curves==null)continue;
   var joined=Curve.JoinCurves(curves,tol*10);section.AddRange(joined);
   var planar=Brep.CreatePlanarBreps(joined.Where(x=>x.IsClosed),tol);if(planar!=null)faces.AddRange(planar);
  }
  if(kept.Count==0)AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Nothing remains on the chosen side. Try Flip.");
  else if(section.Count==0)AddRuntimeMessage(GH_RuntimeMessageLevel.Remark,"The plane does not cut the solid.");
  da.SetDataList(0,kept);da.SetDataList(1,removed);da.SetDataList(2,section);da.SetDataList(3,faces);
 }
 // Rhino's Brep.Trim keeps the side opposite to the normal; Flip turns it around.
 static Plane Keep(Plane p,bool flip){if(flip)p.Flip();return p;}
 static IEnumerable<Brep> Cut(Brep b,Plane plane,out bool whole){
  double tol=ShapeTools.Tolerance;whole=false;Brep[] parts=null;
  try {parts=b.Trim(plane,tol);}catch{parts=null;}
  if(parts==null||parts.Length==0){
   // No intersection: the whole solid is on one side.
   var centre=b.GetBoundingBox(true).Center;
   if(plane.DistanceTo(centre)<0){whole=true;return new[]{b};}
   return Enumerable.Empty<Brep>();
  }
  var result=new List<Brep>();
  foreach(var part in parts){var capped=part.CapPlanarHoles(tol);result.Add(capped??part);}
  var joined=Brep.JoinBreps(result,tol);
  return joined!=null&&joined.Length>0?joined:result;
 }
 public override BoundingBox ClippingBox {get{var b=BoundingBox.Empty;foreach(var x in kept.Concat(removed))b.Union(x.GetBoundingBox(true));return b;}}
 public override void DrawViewportMeshes(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawMeshes(a));
 void DrawMeshes(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  foreach(var b in kept)a.Display.DrawBrepShaded(b,a.ShadeMaterial);
  var m=new DisplayMaterial(Color.FromArgb(190,70,58),0.3);foreach(var f in faces)a.Display.DrawBrepShaded(f,m);
 }
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;
  foreach(var b in kept)a.Display.DrawBrepWires(b,a.WireColour,-1);
  if(showRemoved)foreach(var b in removed)a.Display.DrawBrepWires(b,Color.Gray,-1);
  foreach(var c in section)a.Display.DrawCurve(c,Color.FromArgb(190,70,58),3);
 }
}
}
