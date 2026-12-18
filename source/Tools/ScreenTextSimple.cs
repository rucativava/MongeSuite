using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Special;
using Rhino;
using Rhino.Geometry;
using GH_IO.Serialization;
namespace MongeTools {
public sealed class ScreenText : ScreenTextPlus {
 public override Guid ComponentGuid => new Guid("2d3ac9f7-1806-47e9-8d85-0b99abc0f112");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(ScreenIcon.Create("simple"));
 protected override int ViewportIndex => 2;
 public ScreenText() {Name="ScreenText";NickName="ScreenText";Description="Screen-facing text using the nearest ScreenTextStyle in this definition.";}
 protected override void RegisterInputParams(GH_InputParamManager p) {
  p.AddPointParameter("Point","Point","3D anchor point(s)",GH_ParamAccess.list);
  p.AddTextParameter("Text","Text","Text to display",GH_ParamAccess.list,"Text");
  p.AddTextParameter("Viewport","Viewport","One or more Rhino viewport names",GH_ParamAccess.list,"");
 }
 protected override IGH_Param NewScreenControl(int i) {
  if(i==2){var panel=new GH_Panel();PanelStyling.FitGrey(panel);
   panel.SetUserText(ViewText());return panel;
  }
  return base.NewScreenControl(i);
 }
 readonly List<Point3d> anchors=new List<Point3d>();readonly List<string> texts=new List<string>(),views=new List<string>();
 protected override void SolveInstance(IGH_DataAccess da) {
  anchors.Clear();texts.Clear();views.Clear();labels.Clear();
  da.GetDataList(0,anchors);da.GetDataList(1,texts);da.GetDataList(2,views);
  BuildLabels();
 }
 internal ScreenTextStyle Settings() {
  var doc=OnPingDocument();if(doc==null)return null;
  var all=doc.Objects.OfType<ScreenTextStyle>().Where(x=>!x.Locked).ToList();if(all.Count==0)return null;
  var point=Attributes?.Pivot??new PointF();
  return all.OrderBy(x=>Math.Pow(x.Attributes.Pivot.X-point.X,2)+Math.Pow(x.Attributes.Pivot.Y-point.Y,2)).First();
 }
 void BuildLabels() {
  labels.Clear();var setting=Settings();
  var size=setting?.Size??20;var alignment=setting?.Alignment??4;
  var offset=setting?.Offset??0;var color=setting?.Colour??Color.Black;
  var font=setting?.Font??"Arial";var sub=setting?.Subscripts??true;
  int a=Math.Max(0,Math.Min(8,alignment));double x=a%3-1,y=1-a/3;
  // Centre has no radial direction: use screen-up so Offset remains useful.
  if(a==4)y=1;
  double l=Math.Sqrt(x*x+y*y);
  string view=views.Count>anchors.Count?string.Join("\n",views):"";
  for(int i=0;i<anchors.Count;i++)if(anchors[i].IsValid)labels.Add(new Label {
   Pt=anchors[i],Text=texts.Count==0?"Text":texts[Math.Min(i,texts.Count-1)],
   View=string.IsNullOrEmpty(view)?views.Count==0?"":views[Math.Min(i,views.Count-1)]:view,
   Size=size,Ox=l>0?offset*x/l:0,Oy=l>0?offset*y/l:0,Align=a,Color=color,Font=font,Sub=sub
  });
  Message=setting==null?"Default style":"ScreenTextStyle";
  setting?.UpdateUsageMessage();
 }
 public override void DrawViewportWires(IGH_PreviewArgs args) {BuildLabels();base.DrawViewportWires(args);}
}
public sealed class ScreenTextStyle:GH_Component {
 public override Guid ComponentGuid=>new Guid("88e4cbdf-e2f4-4c0f-87d8-a5841c94fc6b");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(ScreenIcon.Create("settings"));
 // Hidden: MongeTextStyle covers it; kept so older definitions open.
 public override GH_Exposure Exposure=>GH_Exposure.hidden;
 bool restored;
 public override bool Read(GH_IReader reader){
  restored=true;bool ok=base.Read(reader);
  Name="ScreenTextStyle";
  if(NickName=="TextSettings"||NickName=="ScreenTextSettings")NickName="TextStyle";
  return ok;
 }
 public override void AddedToDocument(GH_Document document){
  base.AddedToDocument(document);
  document.ScheduleSolution(40,d=>{
   if(OnPingDocument()!=d)return;
   if(restored)AlignConnectedControls();else CreateMissingControls();
   d.ScheduleSolution(10,again=>{if(OnPingDocument()==again)AlignConnectedControls();});
  });
 }

 protected override void AppendAdditionalComponentMenuItems(System.Windows.Forms.ToolStripDropDown menu){
  base.AppendAdditionalComponentMenuItems(menu);
  Menu_AppendSeparator(menu);
  Menu_AppendItem(menu,"Create missing controls",(sender,e)=>CreateMissingControls());
  Menu_AppendItem(menu,"Align connected controls",(sender,e)=>AlignConnectedControls());
 }
 IGH_Param MakeControl(int i){
  if(i==1){var list=new GH_ValueList {Name="Text alignment",NickName="Alignment",ListMode=GH_ValueListMode.DropDown};
   string[] names={"Top left","Top centre","Top right","Middle left","Centre","Middle right","Bottom left","Bottom centre","Bottom right"};
   list.ListItems.Clear();for(int k=0;k<9;k++){var item=new GH_ValueListItem(names[k],k.ToString());item.Selected=k==4;list.ListItems.Add(item);}return list;}
  if(i==3)return new GH_ColourSwatch {SwatchColour=Colour};
  if(i==5)return new GH_BooleanToggle {Value=Subscripts};
  if(i==4){var p=new GH_Panel();PanelStyling.FitGrey(p);p.SetUserText(Font);return p;}
  var slider=new GH_NumberSlider();slider.Slider.Minimum=0;slider.Slider.Maximum=i==0?100:50;
  slider.Slider.Type=Grasshopper.GUI.Base.GH_SliderAccuracy.Float;slider.Slider.DecimalPlaces=1;
  slider.SetSliderValue(i==0?(decimal)Size:(decimal)Offset);slider.NickName=i==0?"Size":"Offset";return slider;
 }
 void CreateMissingControls(){
  var doc=OnPingDocument();if(doc==null)return;Attributes.PerformLayout();
  for(int i=0;i<Params.Input.Count;i++){
   if(Params.Input[i].SourceCount>0)continue;
   var control=MakeControl(i);control.CreateAttributes();
   control.Attributes.Pivot=new PointF(Attributes.Bounds.Left-200,Params.Input[i].Attributes.InputGrip.Y);
   doc.AddObject(control,false);Params.Input[i].AddSource(control);
  }
  AlignConnectedControls();ExpireSolution(true);
 }
 void AlignConnectedControls(){
  Attributes.PerformLayout();var placed=new HashSet<Guid>();
  for(int i=0;i<Params.Input.Count;i++){
   if(Params.Input[i].SourceCount!=1)continue;
   var p=Params.Input[i].Sources[0];
   if(!(p is GH_NumberSlider)&&!(p is GH_BooleanToggle)&&!(p is GH_ColourSwatch)&&!(p is GH_ValueList)&&!(p is GH_Panel))continue;
   if(!placed.Add(p.InstanceGuid))continue;
   p.Attributes.PerformLayout();var d=ControlPlacement.Offset(p.Attributes.Bounds,p.Attributes.OutputGrip,
    Attributes.Bounds.Left-45,Params.Input[i].Attributes.InputGrip.Y);
   var pivot=p.Attributes.Pivot;p.Attributes.Pivot=new PointF(pivot.X+d.X,pivot.Y+d.Y);
   p.Attributes.ExpireLayout();p.Attributes.PerformLayout();
  }
  Grasshopper.Instances.ActiveCanvas?.Invalidate();
 }
 public ScreenTextStyle():base("ScreenTextStyle","TextStyle","Default appearance for the nearest ScreenText components in this Grasshopper definition.",MongeSuite.Tabs.Suite,MongeSuite.Tabs.Utilities) {}
 internal void UpdateUsageMessage(){
  var doc=OnPingDocument();
  int count=doc==null?0:doc.Objects.OfType<ScreenText>().Count(x=>!x.Locked&&x.Settings()==this);
  var label=count==0?"Style · unused":count==1?"Style · 1 ScreenText":"Style · "+count+" ScreenTexts";
  if(Message!=label){Message=label;Grasshopper.Instances.ActiveCanvas?.Invalidate();}
 }
 public double Size {get;private set;}=20;
 public double Offset {get;private set;}=0;
 public int Alignment {get;private set;}=4;
 public Color Colour {get;private set;}=Color.Black;
 public string Font {get;private set;}="Arial";
 public bool Subscripts {get;private set;}=true;
 protected override void RegisterInputParams(GH_InputParamManager p) {
  p.AddNumberParameter("Size","Size","Text size in viewport pixels",GH_ParamAccess.item,20);
  p.AddIntegerParameter("Alignment","Alignment","Text placement, 0–8",GH_ParamAccess.item,4);
  p.AddNumberParameter("Offset","Offset","Distance from the anchor in viewport pixels; Centre offsets upward",GH_ParamAccess.item,0);
  p.AddColourParameter("Colour","Colour","Text colour",GH_ParamAccess.item,Color.Black);
  p.AddTextParameter("Font","Font","Installed font",GH_ParamAccess.item,"Arial");
  p.AddBooleanParameter("Subscripts","Subscripts","Use subscripts for digits following letters",GH_ParamAccess.item,true);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p) {}
 protected override void SolveInstance(IGH_DataAccess da) {
  UpdateUsageMessage();
  double size=Size,offset=Offset;int align=Alignment;Color colour=Colour;string font=Font;bool subs=Subscripts;
  da.GetData(0,ref size);da.GetData(1,ref align);da.GetData(2,ref offset);da.GetData(3,ref colour);da.GetData(4,ref font);da.GetData(5,ref subs);
  if(size<=0||!double.IsFinite(size)||offset<0||!double.IsFinite(offset)||align<0||align>8){AddRuntimeMessage(GH_RuntimeMessageLevel.Warning,"Use positive Size, nonnegative Offset and Alignment from 0 to 8.");return;}
  bool changed=Size!=size||Offset!=offset||Alignment!=align||Colour!=colour||Font!=font||Subscripts!=subs;
  Size=size;Offset=offset;Alignment=align;Colour=colour;Font=font;Subscripts=subs;
  if(changed)RhinoDoc.ActiveDoc?.Views.Redraw();
 }
}
}
