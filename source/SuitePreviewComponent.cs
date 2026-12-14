using System;
using System.Collections.Generic;
using System.Drawing;
using Grasshopper.Kernel;
using Grasshopper.Kernel.Special;
using GH_IO.Serialization;
using Rhino;
namespace MongeSuite {
public abstract class SuitePreviewComponent:GH_Component {
 protected SuitePreviewComponent(string name,string nick,string description):base(name,nick,description,Tabs.Suite,Tabs.Projection){}
 bool restored;
 public override bool Read(GH_IReader reader){restored=true;return base.Read(reader);}
 protected virtual void InitialiseViews(){}
 protected abstract IGH_Param MakeControl(int index);
 public override void AddedToDocument(GH_Document document){
  base.AddedToDocument(document);
  document.ScheduleSolution(40,d=>{
   if(OnPingDocument()!=d)return;
   if(!restored){InitialiseViews();CreateControls();}else AlignControls();
   d.ScheduleSolution(10,x=>{if(OnPingDocument()==x)AlignControls();});
  });
 }
 protected override void AppendAdditionalComponentMenuItems(System.Windows.Forms.ToolStripDropDown menu){
  base.AppendAdditionalComponentMenuItems(menu);Menu_AppendSeparator(menu);
  Menu_AppendItem(menu,"Create missing controls",(s,e)=>CreateControls());
  Menu_AppendItem(menu,"Align connected controls",(s,e)=>AlignControls());
 }
 protected void CreateControls(){
  var doc=OnPingDocument();if(doc==null)return;Attributes.PerformLayout();
  for(int i=0;i<Params.Input.Count;i++){
   if(Params.Input[i].SourceCount>0)continue;var c=MakeControl(i);if(c==null)continue;
   c.CreateAttributes();c.Attributes.Pivot=new PointF(Attributes.Bounds.Left-240,Params.Input[i].Attributes.InputGrip.Y);
   doc.AddObject(c,false);Params.Input[i].AddSource(c);
  }
  AlignControls();ExpireSolution(true);
 }
 protected void AlignControls(){
  Attributes.PerformLayout();var placed=new HashSet<Guid>();
  for(int i=0;i<Params.Input.Count;i++){
   if(Params.Input[i].SourceCount!=1)continue;var c=Params.Input[i].Sources[0];
   if(!(c is GH_BooleanToggle||c is GH_NumberSlider||c is GH_ValueList||c is GH_ColourSwatch)||!placed.Add(c.InstanceGuid))continue;
   c.Attributes.PerformLayout();var p=c.Attributes.Pivot;
   c.Attributes.Pivot=new PointF(p.X+Attributes.Bounds.Left-45-c.Attributes.Bounds.Right,p.Y+Params.Input[i].Attributes.InputGrip.Y-c.Attributes.OutputGrip.Y);
   c.Attributes.ExpireLayout();c.Attributes.PerformLayout();
  }
  Grasshopper.Instances.ActiveCanvas?.Invalidate();
 }
 protected static GH_NumberSlider Slider(string name,decimal value,decimal min,decimal max){
  var s=new GH_NumberSlider();s.NickName=name;s.Slider.Type=Grasshopper.GUI.Base.GH_SliderAccuracy.Float;s.Slider.DecimalPlaces=1;
  s.Slider.Minimum=min;s.Slider.Maximum=max;s.SetSliderValue(value);return s;
 }
}
}
