using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using GH_IO.Serialization;
using Rhino;
using Rhino.Display;
using Rhino.Geometry;
[assembly: System.Reflection.AssemblyVersion("0.5.5.0")]
namespace MongeTools {
internal static class RotationIcon {
 internal static Bitmap Create() {
  using(var stream = new System.IO.MemoryStream(Convert.FromBase64String("iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAABfElEQVR4nGNgGAXEAgnHTAUgTqAAKxCyIMG/ZuH/gvmHScYgfSD9BC0AKV56/ScYL7zyA4xhfGSMLgfSR7IF6euf/w9Z9AirBehyZFkw6dSX/0pNV7D6Al2OLAtA2Gby7f8l219j9QWyHNkWZG548d977n2sFiDLkW3BlDOQoFh8DTOYkOXItgCEDXtu/G8++B6rL2ByeC0ASuyH4ut6EQ3/rdN6UbBq4eb/BmWbMMSR5UD6QPqRzILhAgY0gd/OGV3/3bJ64NimbOV/tbI9KGLY5KRdskGWHMawAM03DcVTNvw/9/w7HK+/+vG/VttVFDFsciB9IP2E4oFFxiXn/JoTd1AMkm+4/P/A/S9YLYHJnX7y9b91YstvoBkGhCwxACkEaQAZMPPEG7AhgXPv/t97F9USdDmQw0AOBDmUkCXwoDr99Nt/20k3/y859w7D9djkSAqqxoW7/3etPPS/ZelBMI0No8u1LzvwX9GzABRUOoQsUaFp/TAK6AYAmSgTdoxJFQUAAAAASUVORK5CYII=")))
  using(var image = new Bitmap(stream)) return new Bitmap(image);
 }
}
internal static class PanelStyling {
 internal static void FitGrey(Grasshopper.Kernel.Special.GH_Panel p) {
  p.NickName="";
  p.Properties.Colour=Color.FromArgb(210,210,210);
  p.Properties.DrawIndices=false;
  p.Properties.DrawPaths=false;
  // Grasshopper exposes this flag as protected on GH_Panel.
  var property=p.GetType().GetProperty("AutoResize",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic);
  try {if(property!=null&&property.CanWrite)property.SetValue(p,true);} catch {}
 }
}
internal static class ViewportMapping {
 internal static string[] Assign(string[] names,int[] roles) {
  var result=new string[4];var used=new HashSet<string>(StringComparer.OrdinalIgnoreCase);
  // Prefer orthographic roles so the fixed result targets a horizontal view.
  for(int slot=0;slot<4;slot++) for(int i=0;i<names.Length;i++)
   if(roles[i]==slot && !string.IsNullOrWhiteSpace(names[i]) && used.Add(names[i].Trim())) {result[slot]=names[i].Trim();break;}
  for(int slot=0;slot<4;slot++) if(result[slot]==null) {
   for(int i=0;i<names.Length;i++) if(!string.IsNullOrWhiteSpace(names[i]) && used.Add(names[i].Trim())) {result[slot]=names[i].Trim();break;}
   if(result[slot]==null)result[slot]="(none "+(slot+1)+")";
  }
  return result;
 }
}
internal static class ControlPlacement {
 internal static PointF Offset(RectangleF bounds,PointF output,float right,float inputY) => new PointF(right-bounds.Right,inputY-output.Y);
}
public sealed class MongeInfo : GH_AssemblyInfo {
 public override string Name => "MongeTools";
 public override string Description => "Monge geometry and screen text tools.";
 public override Guid Id => new Guid("a6b28f3a-403b-4527-978f-c3ef844966b5");
 public override Bitmap Icon => RotationIcon.Create();
 public override string AuthorName => "Pedro Varela";
 public override string AuthorContact => "";
}
public sealed class MongeRotation : GH_Component {
 public static readonly Guid TypeId = new Guid("c2cf1ddb-9071-4e8b-9376-ec052b937cc8");
 public override Guid ComponentGuid => TypeId;
 protected override Bitmap Icon => RotationIcon.Create();
 public override GH_Exposure Exposure => GH_Exposure.primary;
 public MongeRotation() : base("Monge Rotation", "MongeRotation", "Rotate visible XZ previews around the X axis. View input nicknames select viewports. Use the native Screen Text+ for labels.", "Display", "Preview") {
  Message = "0.5.5";
  Params.ParameterNickNameChanged += (sender, args) => {
   RefreshViewHelp();
   RhinoDoc.ActiveDoc?.Views.Redraw();
  };
  RefreshViewHelp();
 }
 public override bool IsPreviewCapable => true;
 bool restored, setupDone;

 public override void AddedToDocument(GH_Document document) {
  base.AddedToDocument(document);
  document.ScheduleSolution(5, d => {
   if(OnPingDocument()!=d || restored || setupDone) return;
   setupDone=true;
   ReadViewportNames(false);
   CreateControls(false);
   ExpireSolution(false);
  });
 }
 protected override void AppendAdditionalComponentMenuItems(System.Windows.Forms.ToolStripDropDown menu) {
  base.AppendAdditionalComponentMenuItems(menu);
  Menu_AppendSeparator(menu);
  Menu_AppendItem(menu,"Read Rhino viewport names",(sender,e)=>ReadViewportNames(true));
  Menu_AppendItem(menu,"Create missing controls",(sender,e)=>CreateControls());
  Menu_AppendItem(menu,"Align connected controls",(sender,e)=>AlignControls());
 }
 void ReadViewportNames(bool recordUndo) {
  var model=RhinoDoc.ActiveDoc;
  if(model==null)return;
  var views=model.Views.GetViewList(true,false).Select(v=>v.MainViewport).ToList();
  if(views.Count==0)return;
  var names=views.Select(v=>v.Name).ToArray();
  var roles=views.Select(v=> {
   if(!v.IsParallelProjection)return 3;
   var a=v.CameraDirection;
   if(Math.Abs(a.Z)>.999)return 1;
   if(Math.Abs(a.Y)>.999)return 0;
   if(Math.Abs(a.X)>.999)return 2;
   return -1;
  }).ToArray();
  var selected=ViewportMapping.Assign(names,roles);
  if(recordUndo)RecordUndoEvent("Read Rhino viewport names");
  for(int i=0;i<4;i++)Params.Input[i+1].NickName=selected[i];
  RefreshViewHelp();
  Params.OnParametersChanged();
  Attributes.ExpireLayout();
  ExpireSolution(recordUndo);
  model.Views.Redraw();
 }
 IGH_Param NewControl(int index) {
  if(index==0) {
   var slider=new Grasshopper.Kernel.Special.GH_NumberSlider();
   slider.Slider.Minimum=0;slider.Slider.Maximum=90;
   slider.Slider.Type=Grasshopper.GUI.Base.GH_SliderAccuracy.Float;
   slider.Slider.DecimalPlaces=1;slider.SetSliderValue((decimal)degrees);
   slider.NickName="Angle";return slider;
  }
  if(index==6 || index==9 || index==11) {
   return new Grasshopper.Kernel.Special.GH_ColourSwatch {
    SwatchColour=index==6?arc:index==9?gridColor:over
   };
  }
  bool value=index>=1&&index<=4?visible[index-1]:index==5?arcs:index==7?partial:index==8?grid:final;
  return new Grasshopper.Kernel.Special.GH_BooleanToggle {Value=value};
 }
 void CreateControls(bool recompute=true) {
  var doc=OnPingDocument();if(doc==null)return;
  Attributes.PerformLayout();
  var created=new List<Tuple<int,IGH_Param>>();
  for(int i=0;i<Params.Input.Count;i++) {
   if(Params.Input[i].SourceCount!=0)continue;
   var control=NewControl(i);control.CreateAttributes();
   control.Attributes.Pivot=new PointF(Attributes.Bounds.Left-200,Params.Input[i].Attributes.InputGrip.Y);
   doc.AddObject(control,false);
   Params.Input[i].AddSource(control);
   created.Add(Tuple.Create(i,control));
  }
  foreach(var c in created)PlaceControl(c.Item2,c.Item1);
  AlignControls();
  ExpireSolution(recompute);
  Grasshopper.Instances.ActiveCanvas?.Invalidate();
 }
 void PlaceControl(IGH_Param control,int index) {
  control.Attributes.PerformLayout();
  var offset=ControlPlacement.Offset(control.Attributes.Bounds,control.Attributes.OutputGrip,
   Attributes.Bounds.Left-45,Params.Input[index].Attributes.InputGrip.Y);
  var pivot=control.Attributes.Pivot;
  control.Attributes.Pivot=new PointF(pivot.X+offset.X,pivot.Y+offset.Y);
  control.Attributes.ExpireLayout();control.Attributes.PerformLayout();
 }
 void AlignControls() {
  Attributes.PerformLayout();
  var placed=new HashSet<Guid>();
  for(int i=0;i<Params.Input.Count;i++) {
   if(Params.Input[i].SourceCount!=1)continue;
   var p=Params.Input[i].Sources[0];
   if(!(p is Grasshopper.Kernel.Special.GH_BooleanToggle) && !(p is Grasshopper.Kernel.Special.GH_NumberSlider) && !(p is Grasshopper.Kernel.Special.GH_ColourSwatch))continue;
   if(placed.Add(p.InstanceGuid))PlaceControl(p,i);
  }
  Grasshopper.Instances.ActiveCanvas?.Invalidate();
 }

 protected override void RegisterInputParams(GH_InputParamManager p) {
  p.AddNumberParameter("Angle","Angle","Rotation in degrees, 0 to 90",GH_ParamAccess.item,45);
  foreach(var name in new[]{"PFP","PHP","PPP","Perspetiva"}) p.AddBooleanParameter(name,name,"Show animation in the viewport matching this input nickname. Right-click this input and edit its nickname to the viewport name, for example Front, Top, Right, Perspective or any custom name. Matching ignores case and surrounding spaces.",GH_ParamAccess.item,name=="Perspetiva");
  p.AddBooleanParameter("ShowArcs","ShowArcs","Show rotation paths",GH_ParamAccess.item,true);
  p.AddColourParameter("ArcColor","ArcColor","Rotation path colour",GH_ParamAccess.item,Color.RoyalBlue);
  p.AddBooleanParameter("PartialArcs","PartialArcs","End rotation paths at current angle",GH_ParamAccess.item,true);
  p.AddBooleanParameter("ShowGrid","ShowGrid","Show moving plane grid",GH_ParamAccess.item,true);
  p.AddColourParameter("GridColor","GridColor","Moving grid colour",GH_ParamAccess.item,Color.LightBlue);
  p.AddBooleanParameter("ShowFinal","ShowFinal","Show fixed final fold in the viewport named by the PHP input",GH_ParamAccess.item,true);
  p.AddColourParameter("ColorOverride","ColorOverride","Animated copies only. Transparent preserves original colours",GH_ParamAccess.item,Color.Transparent);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p) {}
 bool arcs=true,partial=true,grid=true,final=true; double degrees=45; bool[] visible={false,false,false,true}; Color arc=Color.RoyalBlue,gridColor=Color.LightBlue,over=Color.Transparent;
 protected override void SolveInstance(IGH_DataAccess da) {
  da.GetData(0,ref degrees); for(int i=0;i<4;i++) da.GetData(i+1,ref visible[i]);
  da.GetData(5,ref arcs); da.GetData(6,ref arc); da.GetData(7,ref partial); da.GetData(8,ref grid); da.GetData(9,ref gridColor); da.GetData(10,ref final); da.GetData(11,ref over);
  if(double.IsNaN(degrees)||double.IsInfinity(degrees)) degrees=0;
  degrees=Math.Max(0,Math.Min(90,degrees));
 }
 // One-time migration of the supplied Python controller's serialized inputs.
 public override bool Read(GH_IReader reader) {
  restored=true; setupDone=true;
  bool ok=base.Read(reader); var legacy=reader.FindChunk("ParameterData");
  if(legacy!=null) for(int i=0;i<Params.Input.Count;i++){var p=legacy.FindChunk("InputParam",i+(legacy.FindChunk("InputParam",12)!=null?1:0));if(p!=null)Params.Input[i].Read(p);}
  for(int i=Params.Output.Count-1;i>=0;i--)Params.UnregisterOutputParameter(Params.Output[i],true);
  // Serialized Python inputs contain old help text. Restore help, preserving names and wires.
  Name = "Monge Rotation";
  Category = "Display";
  SubCategory = "Preview";
  Message = "0.5.5";
  RefreshViewHelp();
  return ok;
 }
 void RefreshViewHelp() {
  for(int i=1;i<Math.Min(5,Params.Input.Count);i++) {
   Params.Input[i].MutableNickName = true;
   Params.Input[i].Description = "Show animation in the viewport matching this input nickname. Right-click this input and edit its nickname to the viewport name: Front, Top, Right, Perspective or any custom name. Matching ignores case and surrounding spaces. Renaming selects a viewport; it does not change the world XZ rotation plane."
    + (i==2 ? " This input also selects the viewport for ShowFinal." : "");
  }
  if(Params.Input.Count>10) Params.Input[10].Description = "Show the fixed final rotation in the viewport named by the second viewport input (initially PHP). Renaming that input also changes the ShowFinal viewport.";
 }
 static string Normal(string s) {s=(s??"").Trim().ToLowerInvariant();return s=="perspectiva"?"perspetiva":s;}
 bool InView(RhinoViewport vp,int index) => Normal(vp.Name)==Normal(Params.Input[index].NickName);
 double Direction() {var doc=RhinoDoc.ActiveDoc;if(doc!=null)foreach(var view in doc.Views)if(InView(view.MainViewport,2))return view.MainViewport.CameraY.Y>=0?1:-1;return -1;}
 bool Source(IGH_DocumentObject o) {
  if(o==this||o is MongeRotation)return false;
  if(o is IGH_ActiveObject active && active.Locked)return false;
  if(!(o is IGH_PreviewObject preview)||preview.Hidden)return false;
  string name=(o.Name+o.NickName).Replace(" ","").ToLowerInvariant();
  if(name.Contains("screentext"))return false;
  // The two supplied text script instances expose their anchor as an output.
  return o.InstanceGuid!=new Guid("2f17501b-aeb9-470f-8a21-3ab5878f8ae7") && o.InstanceGuid!=new Guid("8e047268-5289-4ad8-8f88-a34d7d2ea1f6");
 }
 public override BoundingBox ClippingBox {
  get {var box=BoundingBox.Empty;var doc=OnPingDocument();if(doc==null)return box;
   foreach(var o in doc.Objects) if(Source(o)&&o is IGH_PreviewObject p){var q=p.ClippingBox;if(q.IsValid)box.Union(q);}
   if(!box.IsValid)box=new BoundingBox(new Point3d(-1,-1,-1),new Point3d(1,1,1));
   box.Inflate(Math.Max(1,box.Diagonal.Length)*.3);
   if(box.IsValid)foreach(var p in box.GetCorners()){double r=Math.Sqrt(p.Y*p.Y+p.Z*p.Z);box.Union(new Point3d(p.X,r,r));box.Union(new Point3d(p.X,-r,-r));}return box;
  }
 }
 static object Value(IGH_Goo goo) => goo?.ScriptVariable();
 static List<IGH_Goo> Data(IGH_Param p) => p.VolatileData.AllData(true).ToList();
 static Color Colour(object v,Color fallback){if(v is Color c)return c;if(v is DisplayMaterial m)return m.Diffuse;return fallback;}
 public override void DrawViewportWires(IGH_PreviewArgs args) {
  if(Hidden||Locked)return;
  try {if(final&&InView(args.Viewport,2))Draw(args,false);if(Enumerable.Range(0,4).Any(i=>visible[i]&&InView(args.Viewport,i+1)))Draw(args,true);}
  catch(Exception e){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Preview: "+e.Message);}
 }
 void Draw(IGH_PreviewArgs args,bool moving) {
  var doc=OnPingDocument();if(doc==null)return;var display=args.Display;
  double tol=Math.Max(RhinoDoc.ActiveDoc?.ModelAbsoluteTolerance??1e-6,1e-8),up=Direction();
  double angle=moving?degrees*Math.PI/180:Math.PI/2;
  var rotation=Transform.Rotation(-up*angle,Vector3d.XAxis,Point3d.Origin);
  var originals=new Dictionary<string,Point3d>();var points=new Dictionary<string,Point3d>();var dots=new List<Tuple<Point3d,Color,double>>();
  Func<Point3d,string> key=p=>$"{Math.Round(p.X/tol)},{Math.Round(p.Y/tol)},{Math.Round(p.Z/tol)}";
  Func<Point3d,Point3d> fold=p=>new Point3d(p.X,up*p.Z*Math.Sin(angle),p.Z*Math.Cos(angle));
  Func<Color,Color> color=c=>moving&&over.A>0?over:c;
  Func<object,Point3d?> position=v=>{if(!(v is Point3d p)||!p.IsValid||Math.Abs(p.Y)>tol)return null;originals[key(p)]=p;return fold(p);};
  Func<object,Color,bool> curve=(v,c)=>{
   Curve g=v as Curve;bool temporary=false;
   if(v is Line line){g=new LineCurve(line);temporary=true;}else if(v is Arc a){g=new ArcCurve(a);temporary=true;}else if(v is Circle circle){g=new ArcCurve(circle);temporary=true;}else if(v is Polyline poly){g=new PolylineCurve(poly);temporary=true;}else if(v is Rectangle3d rect){g=new PolylineCurve(rect.ToPolyline());temporary=true;}
   if(g==null)return false;
   try {var box=g.GetBoundingBox(true);if(!box.IsValid||box.Min.Y < -tol||box.Max.Y>tol||(Math.Abs(box.Min.Z)<=tol&&Math.Abs(box.Max.Z)<=tol))return true;
    originals[key(g.PointAtStart)]=g.PointAtStart;originals[key(g.PointAtEnd)]=g.PointAtEnd;
    using(var copy=g.DuplicateCurve()){if(copy.Transform(rotation))display.DrawCurve(copy,color(c),1);}
   }finally{if(temporary)g.Dispose();}return true;
  };
  foreach(var o in doc.Objects){
   if(!Source(o))continue;
   if(o.Name=="Dot Display"&&o is IGH_Component dot){
    var pp=Data(dot.Params.Input[0]);var cc=Data(dot.Params.Input[1]);var ss=Data(dot.Params.Input[2]);
    for(int i=0;i<pp.Count;i++){var p=position(Value(pp[i]));if(!p.HasValue)continue;Color c=cc.Count>0?Colour(Value(cc[Math.Min(i,cc.Count-1)]),Color.Black):Color.Black;double size=ss.Count>0?Convert.ToDouble(Value(ss[Math.Min(i,ss.Count-1)])):1;dots.Add(Tuple.Create(p.Value,c,Math.Max(0,size)));}continue;
   }
   if(o is IGH_PreviewObject po&&!po.IsPreviewCapable)continue;
   IEnumerable<IGH_Param> parameters=o is IGH_Component comp ? comp.Params.Output : o is IGH_Param param ? new[]{param} : Array.Empty<IGH_Param>();
   foreach(var p in parameters){if(p is IGH_PreviewObject hp&&hp.Hidden)continue;
    foreach(var goo in Data(p)){var v=Value(goo);if(curve(v,args.WireColour))continue;var folded=position(v);if(folded.HasValue&&(Math.Abs(folded.Value.Y)>tol||Math.Abs(folded.Value.Z)>tol))points[key(folded.Value)]=folded.Value;}
   }
  }
  foreach(var o in doc.Objects){
   if(!Source(o)||o.Name!="Custom Preview"||!(o is IGH_Component cp))continue;
   var branches=cp.Params.Input[0].VolatileData;var shaders=cp.Params.Input[1].VolatileData;
   for(int i=0;i<branches.PathCount;i++){var geo=branches.get_Branch(i);var mat=shaders.PathCount>0?shaders.get_Branch(Math.Min(i,shaders.PathCount-1)):null;
    for(int j=0;j<geo.Count;j++){Color c=mat!=null&&mat.Count>0?Colour(Value((IGH_Goo)mat[Math.Min(j,mat.Count-1)]),args.WireColour):args.WireColour;var v=Value((IGH_Goo)geo[j]);if(!curve(v,c)){var p=position(v);if(p.HasValue)display.DrawPoint(p.Value,PointStyle.X,4,color(c));}}
   }
  }
  if(moving&&originals.Count>0){
   if(arcs){double sweep=partial?angle:Math.PI/2;if(sweep>1e-8)foreach(var p in originals.Values){if(Math.Abs(p.Z)<=tol)continue;var mid=new Point3d(p.X,up*p.Z*Math.Sin(sweep/2),p.Z*Math.Cos(sweep/2));var end=new Point3d(p.X,up*p.Z*Math.Sin(sweep),p.Z*Math.Cos(sweep));var a=new Arc(p,mid,end);if(a.IsValid)display.DrawArc(a,arc,1);}}
   if(grid){double left=originals.Values.Min(p=>p.X),right=originals.Values.Max(p=>p.X),bottom=Math.Min(0,originals.Values.Min(p=>p.Z)),top=Math.Max(0,originals.Values.Max(p=>p.Z));double margin=Math.Max(1,Math.Max(right-left,top-bottom))*.2;left-=margin;right+=margin;bottom-=margin;top+=margin;
    for(int i=0;i<5;i++){double x=left+(right-left)*i/4,z=bottom+(top-bottom)*i/4;display.DrawLine(fold(new Point3d(x,0,bottom)),fold(new Point3d(x,0,top)),gridColor,1);display.DrawLine(fold(new Point3d(left,0,z)),fold(new Point3d(right,0,z)),gridColor,1);}}
  }
  foreach(var p in points.Values)display.DrawPoint(p,PointStyle.X,4,color(args.WireColour));
  foreach(var d in dots){double scale;if(d.Item3>0&&args.Viewport.GetWorldToScreenScale(d.Item1,out scale))display.DrawPoint(d.Item1,PointStyle.RoundSimple,(float)(.5*d.Item3*scale),color(d.Item2));}
 }
}
}
