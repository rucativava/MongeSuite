using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Special;
using GH_IO.Serialization;
using Rhino;
namespace MongeSuite {
public class MongeSuiteStyle:GH_Component {
 public MongeSuiteStyle():this("MongeSuite Style","SuiteStyle","Legacy combined Style. Use the three separate styles for new definitions."){}
 protected MongeSuiteStyle(string name,string nickname,string description):base(name,nickname,description,Tabs.Suite,Tabs.Style){}
 public override GH_Exposure Exposure=>GH_Exposure.hidden;
 internal virtual StylePart Part=>StylePart.Legacy;
 public override Guid ComponentGuid=>new Guid("e10d763d-b2e1-4fdc-bd59-660e49027c40");
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("style"));
 public string Font="Arial";public double TextSize=20,TextOffset=7,PointDiameter=50,DotDiameter=16;
 public int LineWidth=1,CurveWidth=2,Pattern=0,Markers=0;
 public bool PerspectivePHP=true,PerspectivePFP=true,PerspectivePPP=false;
 public bool LinesPPP=true;public bool LinesPHP=true,LinesPFP=true,LinesFold=true,Original=true;
 public Color OriginalColour=Color.Black;public int PointStroke=1;
 internal bool ShowInSpatial(int plane)=>plane==1?PerspectivePHP:plane==2?PerspectivePFP:PerspectivePPP;
 public bool ProjectionLines=true;public bool Labels=true;public Color TextColour=Color.Black,LineColour=Color.Black;
 public Color PHP=SuitePalette.PHP,PFP=SuitePalette.PFP,PPP=SuitePalette.PPP;
 bool restored;internal bool Valid=true;
 public override bool Read(GH_IReader r){restored=true;return base.Read(r);}
 internal static MongeSuiteStyle Find(GH_Component owner){
  var doc=owner.OnPingDocument();if(doc==null)return null;
  var p=owner.Attributes.Pivot;return doc.Objects.OfType<MongeSuiteStyle>().Where(s=>s.Part==StylePart.Legacy&&!s.Locked&&s.Valid).OrderBy(s=>Math.Pow(s.Attributes.Pivot.X-p.X,2)+Math.Pow(s.Attributes.Pivot.Y-p.Y,2)).FirstOrDefault();
 }
 void OnSolutionEnd(object sender,GH_SolutionEventArgs args){UpdateUsageMessage();}
 public override void RemovedFromDocument(GH_Document doc){doc.SolutionEnd-=OnSolutionEnd;base.RemovedFromDocument(doc);}
 public override void AddedToDocument(GH_Document doc){base.AddedToDocument(doc);doc.SolutionEnd+=OnSolutionEnd;doc.ScheduleSolution(40,d=>{if(OnPingDocument()!=d)return;if(restored)Align();else CreateControls();d.ScheduleSolution(10,x=>{if(OnPingDocument()==x)Align();});});}
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddTextParameter("Font","Font","Installed font family",GH_ParamAccess.item,"Arial");
  p.AddNumberParameter("Text size","Text size","Text height in viewport pixels",GH_ParamAccess.item,20);
  p.AddNumberParameter("Text offset","Text offset","Label offset in viewport pixels",GH_ParamAccess.item,7);
  p.AddColourParameter("Text colour","Text colour","Label colour",GH_ParamAccess.item,Color.Black);
  p.AddBooleanParameter("Labels","Labels","Display names",GH_ParamAccess.item,true);
  p.AddColourParameter("Projection line colour","Projection line colour","Projector and construction line colour",GH_ParamAccess.item,Color.Gray);
  p.AddIntegerParameter("Projection line width","Projection line width","Line width in pixels",GH_ParamAccess.item,1);
  p.AddIntegerParameter("Projection line pattern","Projection line pattern","0 Solid, 1 Dashed, 2 Dotted",GH_ParamAccess.item,0);
  p.AddIntegerParameter("Markers","Markers","0 Cross, 1 Dot, 2 None",GH_ParamAccess.item,0);
  p.AddNumberParameter("Point diameter","Point diameter","Cross diameter in viewport pixels",GH_ParamAccess.item,9);
  p.AddIntegerParameter("Point stroke","Point stroke","Cross arm thickness in viewport pixels",GH_ParamAccess.item,1);
  p.AddNumberParameter("Dot diameter","Dot diameter","Filled dot diameter in viewport pixels",GH_ParamAccess.item,16);
  p.AddIntegerParameter("Geometry width","Geometry width","Projected curve width in pixels",GH_ParamAccess.item,2);
  p.AddColourParameter("PHP colour","PHP colour","Horizontal projection colour",GH_ParamAccess.item,SuitePalette.PHP);
  p.AddColourParameter("PFP colour","PFP colour","Frontal projection colour",GH_ParamAccess.item,SuitePalette.PFP);
  p.AddColourParameter("PPP colour","PPP colour","Profile projection colour",GH_ParamAccess.item,SuitePalette.PPP);
  p.AddBooleanParameter("Projection lines","Projection lines","Spatial projectors in perspective views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PHP in perspective","PHP in perspective","Horizontal projection in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PFP in perspective","PFP in perspective","Frontal projection in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PPP in perspective","PPP in perspective","Profile projection in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PHP","Lines in PHP","Projector traces to the X axis in horizontal views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PFP","Lines in PFP","Projector traces to the X axis in frontal views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PPP","Lines in PPP","Construction lines from the profile projection to the Y and Z axes",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in fold","Lines in fold","Connect horizontal projections to folded frontal projections",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Original geometry","Original geometry","Show and label original geometry in spatial views",GH_ParamAccess.item,true);
  p.AddColourParameter("Original colour","Original colour","Original geometry colour",GH_ParamAccess.item,Color.Black);
 }
 protected override void RegisterOutputParams(GH_OutputParamManager p){}
 protected override void SolveInstance(IGH_DataAccess d){
  // Read by name so the legacy input order remains supported.
  for(int i=0;i<Params.Input.Count;i++)switch(Params.Input[i].Name){
   case "Font":d.GetData(i,ref Font);break;
   case "Text size":d.GetData(i,ref TextSize);break;
   case "Text offset":d.GetData(i,ref TextOffset);break;
   case "Text colour":d.GetData(i,ref TextColour);break;
   case "Labels":d.GetData(i,ref Labels);break;
   case "Projection line colour":d.GetData(i,ref LineColour);break;
   case "Projection line width":d.GetData(i,ref LineWidth);break;
   case "Projection line pattern":d.GetData(i,ref Pattern);break;
   case "Point style":
   case "Markers":d.GetData(i,ref Markers);break;
   case "Point diameter":d.GetData(i,ref PointDiameter);break;
   case "Point stroke":d.GetData(i,ref PointStroke);break;
   case "Dot diameter":d.GetData(i,ref DotDiameter);break;
   case "Curve width":
   case "Geometry width":d.GetData(i,ref CurveWidth);break;
   case "PHP colour":d.GetData(i,ref PHP);break;
   case "PFP colour":d.GetData(i,ref PFP);break;
   case "PPP colour":d.GetData(i,ref PPP);break;
   case "Projection lines":d.GetData(i,ref ProjectionLines);break;
   case "PHP in perspective":d.GetData(i,ref PerspectivePHP);break;
   case "PFP in perspective":d.GetData(i,ref PerspectivePFP);break;
   case "PPP in perspective":d.GetData(i,ref PerspectivePPP);break;
   case "Lines in PHP":d.GetData(i,ref LinesPHP);break;
   case "Lines in PFP":d.GetData(i,ref LinesPFP);break;
   case "Lines in PPP":d.GetData(i,ref LinesPPP);break;
   case "Lines in fold":d.GetData(i,ref LinesFold);break;
   case "Original geometry":d.GetData(i,ref Original);break;
   case "Original colour":d.GetData(i,ref OriginalColour);break;
  }
  Valid=true;
  if(!double.IsFinite(TextSize)||!double.IsFinite(TextOffset)||!double.IsFinite(PointDiameter)||!double.IsFinite(DotDiameter)||TextSize<=0||TextOffset<0||PointDiameter<=0||DotDiameter<=0||PointStroke<1||PointStroke>8||LineWidth<1||CurveWidth<1||Pattern<0||Pattern>2||Markers<0||Markers>2){Valid=false;AddRuntimeMessage(GH_RuntimeMessageLevel.Error,"Sizes and widths must be positive; offset nonnegative; pattern and markers 0–2.");return;}
  UpdateUsageMessage();
  RhinoDoc.ActiveDoc?.Views.Redraw();
 }
 internal void UpdateUsageMessage(){
  var doc=OnPingDocument();int used=doc==null?0:doc.Objects.OfType<GH_Component>().Count(c=>
   (c is MongeProjection||c is MongeFold)&&!c.Locked&&SuiteAppearance.Chosen(c,Part)==this);
  string label=(Part==StylePart.Display?"Display":"Style")+(used==0?" · unused":" · "+used+" components");
  if(Message!=label){Message=label;Grasshopper.Instances.ActiveCanvas?.Invalidate();}
 }
 protected override void AppendAdditionalComponentMenuItems(System.Windows.Forms.ToolStripDropDown menu){base.AppendAdditionalComponentMenuItems(menu);Menu_AppendSeparator(menu);Menu_AppendItem(menu,"Create missing controls",(s,e)=>CreateControls());Menu_AppendItem(menu,"Align connected controls",(s,e)=>Align());}
 IGH_Param Control(int i){
  string name=Params.Input[i].Name;
  if(name=="Font"){var panel=new GH_Panel();panel.NickName="";panel.Properties.Colour=Color.FromArgb(210,210,210);panel.Properties.DrawIndices=false;panel.Properties.DrawPaths=false;panel.SetUserText(Font);
   var prop=panel.GetType().GetProperty("AutoResize",System.Reflection.BindingFlags.Instance|System.Reflection.BindingFlags.NonPublic);if(prop!=null&&prop.CanWrite)prop.SetValue(panel,true);return panel;}
  switch(name){
   case "Text colour":return new GH_ColourSwatch{SwatchColour=TextColour};
   case "Labels":return new GH_BooleanToggle{Value=Labels};
   case "Projection line colour":return new GH_ColourSwatch{SwatchColour=LineColour};
   case "PHP colour":return new GH_ColourSwatch{SwatchColour=PHP};
   case "PFP colour":return new GH_ColourSwatch{SwatchColour=PFP};
   case "PPP colour":return new GH_ColourSwatch{SwatchColour=PPP};
   case "Projection lines":return new GH_BooleanToggle{Value=ProjectionLines};
   case "PHP in perspective":return new GH_BooleanToggle{Value=PerspectivePHP};
   case "PFP in perspective":return new GH_BooleanToggle{Value=PerspectivePFP};
   case "PPP in perspective":return new GH_BooleanToggle{Value=PerspectivePPP};
   case "Lines in PHP":return new GH_BooleanToggle{Value=LinesPHP};
   case "Lines in PFP":return new GH_BooleanToggle{Value=LinesPFP};
   case "Lines in PPP":return new GH_BooleanToggle{Value=LinesPPP};
   case "Lines in fold":return new GH_BooleanToggle{Value=LinesFold};
   case "Original geometry":return new GH_BooleanToggle{Value=Original};
   case "Original colour":return new GH_ColourSwatch{SwatchColour=OriginalColour};
  }
  if(name=="Projection line pattern"||name=="Markers"||name=="Point style"){
   bool pattern=name=="Projection line pattern";var list=new GH_ValueList{ListMode=GH_ValueListMode.DropDown};list.ListItems.Clear();var names=pattern?new[]{"Solid","Dashed","Dotted"}:new[]{"Cross","Dots","None"};
   for(int k=0;k<3;k++)list.ListItems.Add(new GH_ValueListItem(names[k],k.ToString()){Selected=k==(pattern?Pattern:Markers)});return list;
  }
  var slider=new GH_NumberSlider();slider.NickName=name;double value=1;bool integer=false;
  switch(name){
   case "Text size":value=TextSize;integer=false;break;
   case "Text offset":value=TextOffset;integer=false;break;
   case "Projection line width":value=LineWidth;integer=true;break;
   case "Point diameter":value=PointDiameter;integer=false;break;
   case "Point stroke":value=PointStroke;integer=true;break;
   case "Dot diameter":value=DotDiameter;integer=false;break;
   case "Curve width":
   case "Geometry width":value=CurveWidth;integer=true;break;
  }
  slider.Slider.Type=integer?Grasshopper.GUI.Base.GH_SliderAccuracy.Integer:Grasshopper.GUI.Base.GH_SliderAccuracy.Float;slider.Slider.DecimalPlaces=integer?0:1;
  slider.Slider.Minimum=name=="Text offset"?0:1;slider.Slider.Maximum=name=="Point stroke"?8:integer?10:100;
  slider.SetSliderValue((decimal)value);return slider;
 }
 void CreateControls(){var doc=OnPingDocument();if(doc==null)return;Attributes.PerformLayout();for(int i=0;i<Params.Input.Count;i++){if(Params.Input[i].SourceCount>0)continue;var c=Control(i);c.CreateAttributes();c.Attributes.Pivot=new PointF(Attributes.Bounds.Left-200,Params.Input[i].Attributes.InputGrip.Y);doc.AddObject(c,false);Params.Input[i].AddSource(c);}Align();ExpireSolution(true);}
 void Align(){Attributes.PerformLayout();var placed=new HashSet<Guid>();for(int i=0;i<Params.Input.Count;i++){if(Params.Input[i].SourceCount!=1)continue;var c=Params.Input[i].Sources[0];if(!(c is GH_NumberSlider||c is GH_Panel||c is GH_BooleanToggle||c is GH_ColourSwatch||c is GH_ValueList)||!placed.Add(c.InstanceGuid))continue;c.Attributes.PerformLayout();var b=c.Attributes.Bounds;var grip=c.Attributes.OutputGrip;var pivot=c.Attributes.Pivot;c.Attributes.Pivot=new PointF(pivot.X+Attributes.Bounds.Left-45-b.Right,pivot.Y+Params.Input[i].Attributes.InputGrip.Y-grip.Y);c.Attributes.ExpireLayout();c.Attributes.PerformLayout();}Grasshopper.Instances.ActiveCanvas?.Invalidate();}
}
public sealed class LegacyMongeSuiteStyle:MongeSuiteStyle {
 public override Guid ComponentGuid=>new Guid("2530c4da-1785-4617-842b-e1e5f61f15c0");
 public override GH_Exposure Exposure=>GH_Exposure.hidden;
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddTextParameter("Font","Font","Installed font family",GH_ParamAccess.item,"Arial");
  p.AddNumberParameter("Text size","Text size","Text height in viewport pixels",GH_ParamAccess.item,14);
  p.AddNumberParameter("Text offset","Text offset","Label offset in viewport pixels",GH_ParamAccess.item,7);
  p.AddColourParameter("Text colour","Text colour","Label colour",GH_ParamAccess.item,Color.Black);
  p.AddBooleanParameter("Labels","Labels","Display element names",GH_ParamAccess.item,true);
  p.AddColourParameter("Projection line colour","Line colour","Colour of projection lines and rotation paths",GH_ParamAccess.item,Color.Gray);
  p.AddIntegerParameter("Projection line width","Line width","Line width in pixels",GH_ParamAccess.item,1);
  p.AddIntegerParameter("Projection line pattern","Line pattern","0 Solid, 1 Dashed, 2 Dotted",GH_ParamAccess.item,0);
  p.AddIntegerParameter("Markers","Markers","0 Points (cross), 1 Dots (filled circle), 2 None",GH_ParamAccess.item,0);
  p.AddNumberParameter("Point diameter","Point diameter","Point marker diameter in viewport pixels",GH_ParamAccess.item,5);
  p.AddNumberParameter("Dot diameter","Dot diameter","Filled dot diameter in viewport pixels",GH_ParamAccess.item,12);
  p.AddIntegerParameter("Geometry width","Geometry width","Projected curve width in pixels",GH_ParamAccess.item,2);
  p.AddColourParameter("PHP colour","PHP colour","Horizontal projection colour",GH_ParamAccess.item,SuitePalette.PHP);
  p.AddColourParameter("PFP colour","PFP colour","Frontal projection colour",GH_ParamAccess.item,SuitePalette.PFP);
  p.AddColourParameter("PPP colour","PPP colour","Profile projection colour",GH_ParamAccess.item,SuitePalette.PPP);
  p.AddBooleanParameter("Projection lines","Lines perspective","Show spatial projectors in perspective and axonometric views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PHP in perspective","PHP perspective","Show projection 1, labels and projectors in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PFP in perspective","PFP perspective","Show projection 2, labels and projectors in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PPP in perspective","PPP perspective","Show projection 3, labels and projectors in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PHP","Lines PHP","Show epure construction lines in horizontal views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PFP","Lines PFP","Show epure construction lines in frontal views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in fold","Lines fold","Connect horizontal projections to moving and final PFP projections",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Original geometry","Original","Show and label the original objects in spatial views using the same Names input",GH_ParamAccess.item,true);
  p.AddColourParameter("Original colour","Original colour","Colour of original geometry",GH_ParamAccess.item,Color.Black);
  p.AddIntegerParameter("Point stroke","Point stroke","Cross arm thickness in viewport pixels; independent of geometry width",GH_ParamAccess.item,1);
 }
}

}
