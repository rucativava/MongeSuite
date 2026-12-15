using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Rhino.Geometry;
using Rhino.Geometry.Intersect;
namespace MongeSuite {
internal static class Rebatimento {
 // Hinge (charneira): 1 = horizontal trace h, rotation onto PHP; 2 = frontal trace f, rotation onto PFP.
 internal static bool Hinge(Plane plane,int hinge,out Line axis,out double full){
  axis=Line.Unset;full=0;
  var target=hinge==1?Plane.WorldXY:Plane.WorldZX;
  if(!Intersection.PlanePlane(plane,target,out axis))return false;
  var d=axis.Direction;d.Unitize();var n=plane.ZAxis;var nt=target.ZAxis;
  full=Math.Atan2(d*Vector3d.CrossProduct(n,nt),n*nt);
  // The plane may land either way up; take the smaller rotation (at most 90 degrees).
  if(full>Math.PI/2)full-=Math.PI;else if(full<-Math.PI/2)full+=Math.PI;
  return true;
 }
 internal static Transform Rotation(Line axis,double radians)=>Transform.Rotation(radians,axis.Direction,axis.From);
}
public abstract class RebatimentoBase:SuitePreviewComponent {
 protected RebatimentoBase(string name,string nick,string description):base(name,nick,description){}
 private protected readonly List<Shape> start=new List<Shape>(),end=new List<Shape>();
 protected Line axis=Line.Unset;protected double radians;protected bool paths=true;
 protected abstract bool Back{get;}
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddPlaneParameter("Plane","P","Plane to rotate, e.g. an oblique plane ω",GH_ParamAccess.item);
  p.AddIntegerParameter("Hinge","Hinge","1 = horizontal trace h, onto PHP; 2 = frontal trace f, onto PFP",GH_ParamAccess.item,1);
  p.AddGenericParameter("Geometry","G",Back?"Geometry drawn in the rotated (rebatido) position, on PHP or PFP":"Geometry contained in the plane",GH_ParamAccess.list);
  p.AddTextParameter("Names","N","Optional: one name per geometry",GH_ParamAccess.list);
  p.AddNumberParameter("Amount","Amount","0 = plane in space, 1 = rotated onto the projection plane",GH_ParamAccess.item,1);
  p.AddBooleanParameter("Rotation paths","Paths","Show the circular path of each point",GH_ParamAccess.item,true);
  p[3].Optional=true;
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){
  p.AddGenericParameter(Back?"Counter-rotated geometry":"Rotated geometry","G",Back?"Geometry back in the plane, at the current amount":"Geometry rotated about the hinge, at the current amount",GH_ParamAccess.list);
  p.AddLineParameter("Hinge line","Hinge","Charneira: the trace used as rotation axis",GH_ParamAccess.item);
  p.AddTextParameter("Names","N","Names in the same order",GH_ParamAccess.list);
 }
 public override bool Read(GH_IO.Serialization.GH_IReader reader){bool ok=base.Read(reader);if(Params.Input.Count>3)Params.Input[3].Optional=true;return ok;}
 protected override IGH_Param MakeControl(int i){
  if(i==1){
   var list=new Grasshopper.Kernel.Special.GH_ValueList{ListMode=Grasshopper.Kernel.Special.GH_ValueListMode.DropDown};list.ListItems.Clear();
   list.ListItems.Add(new Grasshopper.Kernel.Special.GH_ValueListItem("h onto PHP","1"){Selected=true});
   list.ListItems.Add(new Grasshopper.Kernel.Special.GH_ValueListItem("f onto PFP","2"));
   return list;
  }
  if(i==4){var s=Slider("Amount",1,0,1);s.Slider.DecimalPlaces=2;s.SetSliderValue(1);return s;}
  return null;
 }
 protected override void SolveInstance(IGH_DataAccess da){
  start.Clear();end.Clear();axis=Line.Unset;
  var plane=Plane.Unset;int hinge=1;double amount=1;var geometry=new List<IGH_Goo>();var names=new List<string>();
  if(!da.GetData(0,ref plane))return;da.GetData(1,ref hinge);da.GetDataList(2,geometry);da.GetDataList(3,names);da.GetData(4,ref amount);da.GetData(5,ref paths);
  if(hinge!=1&&hinge!=2){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Hinge must be 1 (h, onto PHP) or 2 (f, onto PFP).");return;}
  if(!(amount>=0&&amount<=1)){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Amount must be between 0 and 1.");return;}
  if(!Rebatimento.Hinge(plane,hinge,out axis,out double full)){AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"The plane is parallel to "+(hinge==1?"PHP":"PFP")+": it has no "+(hinge==1?"horizontal":"frontal")+" trace.");return;}
  radians=(Back?-1:1)*full*amount;
  // Contra-rebatimento starts from the rotated position, so the full rotation goes backwards.
  var xf=Rebatimento.Rotation(axis,radians);
  for(int i=0;i<geometry.Count;i++){
   var s=ShapeTools.Parse(ShapeTools.Value(geometry[i]),i<names.Count?names[i]:"");
   if(s.Points.Count==0&&s.Curves.Count==0){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Item "+(i+1)+" is not a supported Rhino geometry.");continue;}
   start.Add(s);end.Add(ShapeTools.TransformShape(s,xf));
  }
  var len=Math.Max(10,ShapeTools.Bounds(start).Diagonal.Length);var mid=axis.PointAt(.5);var dir=axis.Direction;dir.Unitize();
  axis=new Line(mid-dir*len,mid+dir*len);
  Message=(hinge==1?"h":"f")+" · "+Math.Round(Math.Abs(full)*180/Math.PI,1)+"°";
  da.SetDataList(0,end.SelectMany(s=>s.Objects));da.SetData(1,axis);da.SetDataList(2,end.Select(s=>s.Name));
 }
 public override BoundingBox ClippingBox{get{var b=ShapeTools.Bounds(start);b.Union(ShapeTools.Bounds(end));if(axis.IsValid)b.Union(axis.BoundingBox);return b;}}
 public override void DrawViewportWires(IGH_PreviewArgs a)=>PreviewGuard.Run(this,()=>DrawWires(a));
 void DrawWires(IGH_PreviewArgs a){
  if(Hidden||Locked)return;var style=SuiteAppearance.Find(this);
  var colour=Back?(style?.OriginalColour??Color.Black):Color.FromArgb(150,60,170);
  if(axis.IsValid)a.Display.DrawLine(axis,style?.LineColour??Color.Black,Math.Max(1,style?.CurveWidth??2));
  foreach(var s in end){ShapeTools.Draw(s,a,colour,style);ShapeTools.Label(Back?s.Name:(string.IsNullOrWhiteSpace(s.Name)?"":"("+s.Name.Trim()+"r)"),s.Anchor,a,colour,style);}
  if(!paths||Math.Abs(radians)<1e-9)return;
  int steps=Math.Max(2,(int)Math.Ceiling(Math.Abs(radians)*180/Math.PI/3));
  var rotations=Enumerable.Range(0,steps+1).Select(k=>Rebatimento.Rotation(axis,radians*k/steps)).ToArray();
  foreach(var s in start)foreach(var p in ShapeTools.Samples(s)){
   var path=rotations.Select(r=>{var q=p;q.Transform(r);return q;}).ToArray();
   if(path[0].DistanceTo(path[steps])>1e-8)ShapeTools.GuidePath(path,a,style);
  }
 }
}
public sealed class MongeRebatimento:RebatimentoBase {
 public MongeRebatimento():base("Monge Rebatimento","Rebatimento","Rotate a plane and the geometry it contains about one of its traces (charneira) onto PHP or PFP, to see it in true size. Labels read (Ar)."){}
 public override Guid ComponentGuid=>new Guid("fab39510-09ec-4efc-a14c-f43578098b3c");
 protected override Bitmap Icon=>SuiteIcon.Mono(SuiteIcon.Create(true));
 protected override bool Back=>false;
}
public sealed class MongeContraRebatimento:RebatimentoBase {
 public MongeContraRebatimento():base("Monge Contra-rebatimento","ContraRebatimento","Take geometry drawn in the rotated (rebatido) position back into the plane, about the same hinge. Use the same Plane and Hinge as the Monge Rebatimento."){}
 public override Guid ComponentGuid=>new Guid("bf74d0e7-425c-4728-972d-1dcadd97c96c");
 protected override Bitmap Icon=>SuiteIcon.Mono(SuiteIcon.FlipX(SuiteIcon.Create(true)));
 protected override bool Back=>true;
}
}
