using System;
using System.Drawing;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Types;
using Grasshopper.Kernel.Special;
using GH_IO.Serialization;
using Rhino;
using Rhino.Display;
using Rhino.Geometry;
using Rhino.DocObjects;
using Eto.Forms;
namespace MongeTools {
internal static class ScreenIcon {
 internal static Bitmap Create(string kind) {
  string data=kind=="settings"?"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAAU0lEQVR4nGNgGAWDBkjaxvwnFY8wCwhZSrFhI9cCte6r/0EYF59qFqDjoWEBLsOJtoQUC/CJDQ0LaBJE+CwhaDhdLCAGkJzRCIUrxa6juQVDDgAAoGJDcWbaFpkAAAAASUVORK5CYII=":kind=="plus"?"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAAQklEQVR4nGNgGAWDBkjaxvwnFY8wCwhZSrFhoxbQzAK17qv/YXjUAvpYgGwgITxCLUAHFMUBMYBkC0j1+uCzYMgBAGmIO+Ki3qdHAAAAAElFTkSuQmCC":"iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAAMklEQVR4nGNgGAWDBkjaxvwnFY8wCwhZSrFhoxaMWjBqwagFgwmodV/9TwgPbguGHAAA29+sNgGvt1EAAAAASUVORK5CYII=";
  using(var stream=new System.IO.MemoryStream(Convert.FromBase64String(data)))
  using(var image=new Bitmap(stream))return new Bitmap(image);
 }
}
public class ScreenTextPlus : GH_Component {
 public override Guid ComponentGuid => new Guid("c8fe03ba-44f5-409a-ad6b-97e94058e953");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(ScreenIcon.Create("plus"));
 public override GH_Exposure Exposure => GH_Exposure.primary;
 public override bool IsPreviewCapable => true;
 bool restored,selectorPending;
 public override void AddedToDocument(GH_Document document) {
  base.AddedToDocument(document);
  document.ScheduleSolution(40,d=> {
   if(selectorPending||OnPingDocument()!=d)return;
   selectorPending=true;
   try {
    if(restored)AlignConnectedControls();
    else CreateMissingControls();
    d.ScheduleSolution(10,again=>{if(OnPingDocument()==again)AlignConnectedControls();});
   } finally {selectorPending=false;}
  });
 }
 public ScreenTextPlus():base("Screen Text+","ScreenText+","Screen-facing labels with viewport filter, nine positions, pixel sizing, fonts and subscripts.",MongeSuite.Tabs.Suite,MongeSuite.Tabs.Utilities) {}
 static readonly string[] Positions={"Top left","Top centre","Top right","Middle left","Centre","Middle right","Bottom left","Bottom centre","Bottom right"};
 public override bool Read(GH_IReader reader) {
  restored=true;
  bool ok=base.Read(reader);
  var legacy=reader.FindChunk("ParameterData");
  if(legacy!=null)for(int i=0;i<Params.Input.Count;i++){
   var chunk=legacy.FindChunk("InputParam",i);
   if(chunk!=null)Params.Input[i].Read(chunk);
  }
  for(int i=Params.Output.Count-1;i>=0;i--)Params.UnregisterOutputParameter(Params.Output[i],true);
  Name=this is ScreenText?"ScreenText":"Screen Text+"; Category=MongeSuite.Tabs.Suite; SubCategory=MongeSuite.Tabs.Utilities;
  for(int i=0;i<Params.Input.Count;i++)Params.Input[i].Access=GH_ParamAccess.list;

  string[] inputNames=this is ScreenText?new[]{"Point","Text","Viewport"}:new[]{"Point","Text","Size","Alignment","Offset","Colour","Font","Viewport","Subscripts"};
  for(int i=0;i<inputNames.Length;i++){
   Params.Input[i].Name=inputNames[i];Params.Input[i].NickName=inputNames[i];
  }

  return ok;
 }
 protected override void AppendAdditionalComponentMenuItems(System.Windows.Forms.ToolStripDropDown menu) {
  base.AppendAdditionalComponentMenuItems(menu);
  Menu_AppendSeparator(menu);
  Menu_AppendItem(menu,"Create missing controls",(sender,e)=>CreateMissingControls());
  Menu_AppendItem(menu,"Align connected controls",(sender,e)=>AlignConnectedControls());
  Menu_AppendItem(menu,"Fill panel with all Rhino viewports",(sender,e)=>RefreshViewportPanel());
  Menu_AppendItem(menu,"Select Rhino viewports…",(sender,e)=>SelectViewportPanel());
 }
 protected static string[] ViewNames() {
  var doc=RhinoDoc.ActiveDoc;
  return doc==null?Array.Empty<string>():doc.Views.GetViewList(true,false)
   .Select(v=>v.MainViewport.Name).Where(n=>!string.IsNullOrWhiteSpace(n))
   .Distinct(StringComparer.OrdinalIgnoreCase).ToArray();
 }
 protected static string ViewText() => string.Join("\n",ViewNames());
 protected virtual int ViewportIndex => 7;
 GH_Panel ConnectedViewportPanel() => Params.Input[ViewportIndex].Sources.OfType<GH_Panel>().FirstOrDefault();
 GH_Panel EnsureViewportPanel() {
  var p=ConnectedViewportPanel();if(p!=null)return p;
  var doc=OnPingDocument();if(doc==null)return null;
  p=new GH_Panel();PanelStyling.FitGrey(p);p.SetUserText("");p.CreateAttributes();
  Attributes.PerformLayout();
  p.Attributes.Pivot=new PointF(Attributes.Bounds.Left-200,Params.Input[ViewportIndex].Attributes.InputGrip.Y);
  doc.AddObject(p,false);Params.Input[ViewportIndex].AddSource(p);
  AlignConnectedControls();return p;
 }
 void WriteViewportPanel(string value) {
  var p=EnsureViewportPanel();if(p==null)return;
  if(p.UserText==value)return;
  p.RecordUndoEvent("Change Rhino viewport selection");
  p.SetUserText(value);p.ExpireSolution(true);ExpireSolution(true);
  AlignConnectedControls();
 }
 void RefreshViewportPanel() {
  WriteViewportPanel(ViewText());
 }
 void SelectViewportPanel() {
  var names=ViewNames();
  if(names.Length==0){RhinoApp.WriteLine("MongeTools: no Rhino viewports are open.");return;}
  var old=ConnectedViewportPanel()?.UserText??"";
  var selected=new HashSet<string>(old.Split(new[]{'\r','\n'},StringSplitOptions.RemoveEmptyEntries)
   .Select(n=>n.Trim()),StringComparer.OrdinalIgnoreCase);
  var dialog=new Dialog<bool> {Title="Select Rhino viewports",Resizable=false,Padding=new Eto.Drawing.Padding(12)};
  var layout=new DynamicLayout {Spacing=new Eto.Drawing.Size(8,6)};
  layout.AddRow(new Eto.Forms.Label {Text="Select the viewports to write in the Viewport panel:"});
  var checks=new List<CheckBox>();
  foreach(var name in names) {
   var check=new CheckBox {Text=name,Checked=selected.Contains(name)};
   checks.Add(check);layout.AddRow(check);
  }
  var ok=new Button {Text="OK"};var cancel=new Button {Text="Cancel"};
  ok.Enabled=checks.Any(c=>c.Checked==true);
  foreach(var check in checks)check.CheckedChanged+=(sender,e)=>ok.Enabled=checks.Any(c=>c.Checked==true);
  ok.Click+=(sender,e)=>dialog.Close(true);
  cancel.Click+=(sender,e)=>dialog.Close(false);
  dialog.PositiveButtons.Add(ok);dialog.NegativeButtons.Add(cancel);
  dialog.Content=layout;
  if(dialog.ShowModal(Eto.Forms.Application.Instance.MainForm))
   WriteViewportPanel(string.Join("\n",names.Where((name,i)=>checks[i].Checked==true)));
 }
 protected virtual IGH_Param NewScreenControl(int index) {
  if(index==0)return null; // The anchor always comes from the user's geometry.
  if(index==3) {
   var list=new GH_ValueList {Name="Text position",NickName="Alignment",ListMode=GH_ValueListMode.DropDown};
   list.ListItems.Clear();
   for(int i=0;i<Positions.Length;i++){
    var item=new GH_ValueListItem(Positions[i],i.ToString());item.Selected=i==4;list.ListItems.Add(item);
   }
   return list;
  }
  if(index==5)return new GH_ColourSwatch {SwatchColour=Color.Black};
  if(index==8)return new GH_BooleanToggle {Value=true};
  if(index==2 || index==4){
   var slider=new GH_NumberSlider();slider.Slider.Minimum=0;
   slider.Slider.Maximum=index==2?100:50;
   slider.Slider.Type=Grasshopper.GUI.Base.GH_SliderAccuracy.Float;
   slider.Slider.DecimalPlaces=1;slider.SetSliderValue(index==2?20m:0m);
   slider.NickName=index==2?"Size":"Offset";return slider;
  }
  var panel=new GH_Panel();
  PanelStyling.FitGrey(panel);
  panel.SetUserText(index==7?ViewText():index==6?"Arial":"Text");
  return panel;
 }
 protected void CreateMissingControls() {
  var doc=OnPingDocument();if(doc==null)return;
  Attributes.PerformLayout();
  for(int i=1;i<Params.Input.Count;i++) {
   if(Params.Input[i].SourceCount>0)continue;
   var control=NewScreenControl(i);if(control==null)continue;
   control.CreateAttributes();
   control.Attributes.Pivot=new PointF(Attributes.Bounds.Left-240,Params.Input[i].Attributes.InputGrip.Y);
   doc.AddObject(control,false);Params.Input[i].AddSource(control);
  }
  AlignConnectedControls();ExpireSolution(true);
 }
 protected void AlignConnectedControls() {
  Attributes.PerformLayout();var placed=new HashSet<Guid>();
  for(int i=1;i<Params.Input.Count;i++){
   if(Params.Input[i].SourceCount!=1)continue;
   var control=Params.Input[i].Sources[0];
   if(!(control is GH_BooleanToggle)&&!(control is GH_NumberSlider)&&
      !(control is GH_ColourSwatch)&&!(control is GH_ValueList)&&!(control is GH_Panel))continue;
   if(!placed.Add(control.InstanceGuid))continue;
   control.Attributes.PerformLayout();
   // Place the panel output beside its input, as with the other controls.
   float right=Attributes.Bounds.Left-45;
   var delta=ControlPlacement.Offset(control.Attributes.Bounds,control.Attributes.OutputGrip,
    right,Params.Input[i].Attributes.InputGrip.Y);
   var pivot=control.Attributes.Pivot;
   control.Attributes.Pivot=new PointF(pivot.X+delta.X,pivot.Y+delta.Y);
   control.Attributes.ExpireLayout();control.Attributes.PerformLayout();
  }
  Grasshopper.Instances.ActiveCanvas?.Invalidate();
 }

 protected override void RegisterInputParams(GH_InputParamManager p) {
  p.AddPointParameter("Point","Point","3D anchor point; lists are supported",GH_ParamAccess.list);
  p.AddTextParameter("Text","Text","Text to display",GH_ParamAccess.list,"Text");
  p.AddNumberParameter("Size","Size","Text size in viewport pixels",GH_ParamAccess.list,20);
  p.AddIntegerParameter("Alignment","Alignment","0–8: nine positions around the point",GH_ParamAccess.list,4);
  p.AddNumberParameter("Offset","Offset","Offset from anchor in pixels",GH_ParamAccess.list,0);
  p.AddColourParameter("Colour","Colour","Text colour; no source uses preview wire colour",GH_ParamAccess.list,Color.Black);
  p.AddTextParameter("Font","Font","Installed font name",GH_ParamAccess.list,"Arial");
  p.AddTextParameter("Viewport","Viewport","Exact Rhino viewport name; blank shows in all views",GH_ParamAccess.list,"");
  p.AddBooleanParameter("Subscripts","Subscripts","Draw digits immediately following a letter as subscripts",GH_ParamAccess.list,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p) {}
 protected sealed class Label {
  internal Point3d Pt;internal string Text,Font,View;internal double Size,Ox,Oy;internal int Align;internal bool Sub;internal Color Color;
 }
 protected readonly List<Label> labels=new List<Label>();
 static List<T> Values<T>(IGH_DataAccess da,int i,T fallback) {
  var a=new List<T>();da.GetDataList(i,a);if(a.Count==0)a.Add(fallback);return a;
 }
 static T At<T>(List<T> list,int i) => list[Math.Min(i,list.Count-1)];
 protected override void SolveInstance(IGH_DataAccess da) {
  labels.Clear();
  var pts=new List<Point3d>();if(!da.GetDataList(0,pts))return;
  var txt=Values(da,1,"Text");var size=Values(da,2,20.0);var align=Values(da,3,4);
  var off=Values(da,4,0.0);var colors=Values(da,5,Color.Black);var fonts=Values(da,6,"Arial");var views=Values(da,7,"");var subs=Values(da,8,true);

  for(int i=0;i<pts.Count;i++) {
   var p=pts[i];if(!p.IsValid)continue;
   double h=At(size,i),d=At(off,i);int a=At(align,i);
   if(!double.IsFinite(h)||h<=0||!double.IsFinite(d)||d<0||a<0||a>8) {AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Size must be positive; offset nonnegative; alignment 0–8.");continue;}
   var dx=a%3-1;var dy=1-a/3;double len=Math.Sqrt(dx*dx+dy*dy);
   labels.Add(new Label {Pt=p,Text=At(txt,i)??"",Size=h,Ox=len==0?0:d*dx/len,Oy=len==0?0:d*dy/len,Align=a,Color=At(colors,i),Font=At(fonts,i)??"Arial",View=views.Count>pts.Count?string.Join("\n",views):At(views,i)??"",Sub=At(subs,i)});

  }


  Message="";
 }
 public override BoundingBox ClippingBox {
  get {var box=BoundingBox.Empty;foreach(var l in labels){var a=new BoundingBox(l.Pt,l.Pt);a.Inflate(Math.Max(1,l.Size)*(l.Text.Length+4));box.Union(a);}return box;}
 }
 protected static string Norm(string s) => (s??"").Trim().ToLowerInvariant();
 static double Control(MongeRotation controller,int i,double fallback) {
  if(controller==null)return fallback;
  foreach(var g in controller.Params.Input[i].VolatileData.AllData(true))try{return Convert.ToDouble(g.ScriptVariable());}catch{}return fallback;
 }
 static bool Enabled(MongeRotation controller,int i,bool fallback) => Control(controller,i,fallback?1:0)!=0;
 MongeRotation Controller() {
  var doc=OnPingDocument();if(doc==null)return null;
  var all=doc.Objects.OfType<MongeRotation>().ToList();if(all.Count==0)return null;
  if(all.Count==1)return all[0];
  var a=Attributes?.Pivot??new PointF();
  return all.OrderBy(c=>Math.Pow(c.Attributes.Pivot.X-a.X,2)+Math.Pow(c.Attributes.Pivot.Y-a.Y,2)).First();
 }
 static Color AnimatedColor(MongeRotation c,Color source) {
  if(c==null)return source;
  foreach(var g in c.Params.Input[11].VolatileData.AllData(true)){
   var v=g.ScriptVariable();if(v is Color colour&&colour.A>0)return colour;
  }return source;
 }
 static double Width(string text,string font,double height) {
  using(var probe=new Text3d("|"+text+"|",Plane.WorldXY,height)){
   probe.FontFace=font;var bounds=probe.BoundingBox;
   using(var bars=new Text3d("||",Plane.WorldXY,height)){bars.FontFace=font;return Math.Max(0,bounds.Max.X-bars.BoundingBox.Max.X);}
  }
 }
 public override void DrawViewportWires(IGH_PreviewArgs args) {
  if(Hidden||Locked||labels.Count==0)return;
  var c=Controller();var view=Norm(args.Viewport.Name);
  try {
   DrawStage(args,c,view,false);
   if(c!=null&&!c.Hidden&&!c.Locked){
    bool animated=false;
    for(int i=1;i<5;i++)if(Enabled(c,i,false)&&Norm(c.Params.Input[i].NickName)==view)animated=true;
    if(animated)DrawStage(args,c,view,true);
   }
  }catch(Exception e){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Text preview: "+e.Message);}
 }
 string RoleView(string view,MongeRotation c) {
  if(c==null)return Norm(view);
  string[] roles={"pfp","php","ppp","perspetiva"};var normal=Norm(view);
  if(normal=="perspectiva")normal="perspetiva";
  for(int i=0;i<4;i++)if(normal==roles[i])return Norm(c.Params.Input[i+1].NickName);
  return normal;
 }
 void DrawStage(IGH_PreviewArgs args,MongeRotation c,string view,bool moving) {
  double tol=Math.Max(RhinoDoc.ActiveDoc?.ModelAbsoluteTolerance??1e-6,1e-8);
  string front=c==null?"":Norm(c.Params.Input[1].NickName), horizontal=c==null?"":Norm(c.Params.Input[2].NickName);
  bool on=c!=null&&!c.Hidden&&!c.Locked;
  bool showFinal=on&&Enabled(c,10,true)&&view==horizontal;
  double degrees=Math.Max(0,Math.Min(90,Control(c,0,45))),angle=degrees*Math.PI/180;
  double up=args.Viewport.CameraY.Y>=0?1:-1;
  if(c!=null&&RhinoDoc.ActiveDoc!=null)foreach(var v in RhinoDoc.ActiveDoc.Views)
   if(Norm(v.MainViewport.Name)==horizontal){up=v.MainViewport.CameraY.Y>=0?1:-1;break;}
  foreach(var l in labels) {
   var filters=(l.View??"").Split(new[]{'\n','\r'},StringSplitOptions.RemoveEmptyEntries)
    .Select(v=>RoleView(v,c)).ToArray();
   bool any=filters.Length==0 || filters.Contains("");
   bool matchFront=any||filters.Contains(front),matchHorizontal=any||filters.Contains(horizontal),matchView=any||filters.Contains(view);
   Point3d p=l.Pt;
   if(moving) {
    if(Math.Abs(p.Y)>tol||Math.Abs(p.Z)<=tol||(!matchFront&&!matchHorizontal))continue;
    p=new Point3d(p.X,up*p.Z*Math.Sin(angle),p.Z*Math.Cos(angle));
   }else if(c!=null&&view==horizontal) {
    if(Math.Abs(p.Z)<=tol&&matchHorizontal)p=new Point3d(p.X,p.Y,0);
    else if(showFinal&&Math.Abs(p.Y)<=tol&&(matchFront||matchHorizontal))p=new Point3d(p.X,up*p.Z,0);
    else continue;
   }else if(!matchView)continue;
   double scale;if(!args.Viewport.GetWorldToScreenScale(p,out scale)||scale<=0)continue;
   double height=l.Size/scale;
   var anchor=p+args.Viewport.CameraX*(l.Ox/scale)+args.Viewport.CameraY*(l.Oy/scale);
   var plane=new Plane(anchor,args.Viewport.CameraX,args.Viewport.CameraY);
   var source=this is ScreenText?l.Color:Params.Input[5].SourceCount==0?args.WireColour:l.Color;
   var colour=moving?AnimatedColor(c,source):source;
   var ha=new[]{TextHorizontalAlignment.Right,TextHorizontalAlignment.Center,TextHorizontalAlignment.Left}[l.Align%3];
   var va=new[]{TextVerticalAlignment.BottomOfBoundingBox,TextVerticalAlignment.Middle,TextVerticalAlignment.Top}[l.Align/3];
   if(l.Sub&&Regex.IsMatch(l.Text,@"(?<=\p{L})\d")) {
    var runs=Regex.Split(l.Text,@"(?<=\p{L})(\d+)");
    var widths=runs.Select((r,i)=>Width(r,l.Font,height)*(i%2==1?.65:1)).ToList();double total=widths.Sum();
    double x=ha==TextHorizontalAlignment.Left?0:ha==TextHorizontalAlignment.Center?-total/2:-total;
    for(int i=0;i<runs.Length;i++){
     double f=i%2==1?.65:1;var o=anchor+args.Viewport.CameraX*x+args.Viewport.CameraY*(i%2==1?-.2*height:0);
     args.Display.Draw3dText(runs[i],colour,new Plane(o,args.Viewport.CameraX,args.Viewport.CameraY),height*f,l.Font,false,false,TextHorizontalAlignment.Left,TextVerticalAlignment.Bottom);
     x+=widths[i];
    }
   }else args.Display.Draw3dText(l.Text,colour,plane,height,l.Font,false,false,ha,va);
  }
 }
}
}
