using System;
using System.Drawing;
using Grasshopper.Kernel;
namespace MongeSuite {
public sealed class MongeTextStyle:MongeSuiteStyle {
 public MongeTextStyle():base("MongeTextStyle","TextStyle","Font, size and offset of labels. Label colours follow their geometry. Uses the nearest component of each style type independently."){}
 public override Guid ComponentGuid=>new Guid("3f448079-ce86-46eb-bc59-bd2039d926c7");
 public override GH_Exposure Exposure=>GH_Exposure.primary;
 internal override StylePart Part=>StylePart.Text;
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("textstyle"));
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddTextParameter("Font","Font","Installed font family",GH_ParamAccess.item,"Arial");
  p.AddNumberParameter("Text size","Text size","Text height in viewport pixels",GH_ParamAccess.item,20);
  p.AddNumberParameter("Text offset","Text offset","Label offset in viewport pixels",GH_ParamAccess.item,7);
 }
}
public sealed class MongeGeometryStyle:MongeSuiteStyle {
 public MongeGeometryStyle():base("MongeGeometryStyle","GeometryStyle","Colours, linework and point markers. Uses the nearest component of each style type independently."){}
 public override Guid ComponentGuid=>new Guid("b2f34f14-ab9b-4d7b-8822-f72cf673dd4c");
 public override GH_Exposure Exposure=>GH_Exposure.primary;
 internal override StylePart Part=>StylePart.Geometry;
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("geometrystyle"));
 public override bool Read(GH_IO.Serialization.GH_IReader reader){
  bool ok=base.Read(reader);foreach(var input in Params.Input)if(input.Name=="Markers"){
   input.Name="Point style";input.NickName="Point style";
  }return ok;
 }
 public override void AddedToDocument(GH_Document doc){
  base.AddedToDocument(doc);doc.ScheduleSolution(60,d=>{
   if(OnPingDocument()!=d)return;
   foreach(var input in Params.Input)if(input.Name=="Point style"||input.Name=="Markers")
    foreach(var source in input.Sources)if(source is Grasshopper.Kernel.Special.GH_ValueList list)
     foreach(var item in list.ListItems)if(item.Name=="Points"&&item.Expression=="0")item.Name="Cross";
  });
 }
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddColourParameter("PHP colour","PHP colour","Horizontal projection colour",GH_ParamAccess.item,SuitePalette.PHP);
  p.AddColourParameter("PFP colour","PFP colour","Frontal projection colour",GH_ParamAccess.item,SuitePalette.PFP);
  p.AddColourParameter("PPP colour","PPP colour","Profile projection colour",GH_ParamAccess.item,SuitePalette.PPP);
  p.AddColourParameter("Original colour","Original colour","Original geometry colour",GH_ParamAccess.item,Color.Black);
  p.AddIntegerParameter("Curve width","Curve width","Curve thickness in viewport pixels; does not affect point markers",GH_ParamAccess.item,2);
  p.AddIntegerParameter("Point style","Point style","0 Cross, 1 Dot, 2 None",GH_ParamAccess.item,0);
  p.AddNumberParameter("Point diameter","Point diameter","Marker diameter in viewport pixels, for both Cross and Dots",GH_ParamAccess.item,50);
  p.AddColourParameter("Projection line colour","Projection line colour","Projector and construction line colour",GH_ParamAccess.item,Color.Black);
  p.AddIntegerParameter("Projection line width","Projection line width","Line width in pixels",GH_ParamAccess.item,1);
  p.AddIntegerParameter("Projection line pattern","Projection line pattern","0 Solid, 1 Dashed, 2 Dotted",GH_ParamAccess.item,0);
 }
}
public sealed class MongeDisplaySettings:MongeSuiteStyle {
 public MongeDisplaySettings():base("MongeDisplaySettings","DisplaySettings","Choose what is shown in the orthographic and spatial views. Uses the nearest component of each style type independently."){}
 public override Guid ComponentGuid=>new Guid("c9baedca-d433-45fb-a8ce-d7006fe4047b");
 public override GH_Exposure Exposure=>GH_Exposure.primary;
 internal override StylePart Part=>StylePart.Display;
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("displaystyle"));
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddBooleanParameter("Original geometry","Original geometry","Show and label original geometry in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Labels","Labels","Display names",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PHP in perspective","PHP in perspective","Horizontal projection in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PFP in perspective","PFP in perspective","Frontal projection in spatial views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("PPP in perspective","PPP in perspective","Profile projection in spatial views",GH_ParamAccess.item,false);
  p.AddBooleanParameter("Projection lines","Projection lines","Spatial projectors in perspective views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PHP","Lines in PHP","Projector traces to the X axis in horizontal views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PFP","Lines in PFP","Projector traces to the X axis in frontal views",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in PPP","Lines in PPP","Construction lines from the profile projection to the Y and Z axes",GH_ParamAccess.item,true);
  p.AddBooleanParameter("Lines in fold","Lines in fold","Connect horizontal projections to folded frontal projections",GH_ParamAccess.item,true);
 }
}
public sealed class LegacyMongeGeometryStyle080:MongeSuiteStyle {
 public LegacyMongeGeometryStyle080():base("MongeGeometryStyle","GeometryStyle","Colours, linework and point markers. Uses the nearest component of each style type independently."){}
 public override Guid ComponentGuid=>new Guid("6c983d1e-4b3a-4c78-a9a8-dc78a4f497c8");
 public override GH_Exposure Exposure=>GH_Exposure.hidden;
 internal override StylePart Part=>StylePart.Geometry;
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("geometrystyle"));
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddColourParameter("PHP colour","PHP colour","Horizontal projection colour",GH_ParamAccess.item,SuitePalette.PHP);
  p.AddColourParameter("PFP colour","PFP colour","Frontal projection colour",GH_ParamAccess.item,SuitePalette.PFP);
  p.AddColourParameter("PPP colour","PPP colour","Profile projection colour",GH_ParamAccess.item,SuitePalette.PPP);
  p.AddColourParameter("Original colour","Original colour","Original geometry colour",GH_ParamAccess.item,Color.Black);
  p.AddIntegerParameter("Geometry width","Geometry width","Projected curve width in pixels",GH_ParamAccess.item,2);
  p.AddIntegerParameter("Point style","Point style","0 Cross, 1 Dot, 2 None",GH_ParamAccess.item,0);
  p.AddNumberParameter("Point diameter","Point diameter","Cross diameter in viewport pixels",GH_ParamAccess.item,9);
  p.AddIntegerParameter("Point stroke","Point stroke","Cross arm thickness in viewport pixels",GH_ParamAccess.item,1);
  p.AddNumberParameter("Dot diameter","Dot diameter","Filled dot diameter in viewport pixels",GH_ParamAccess.item,16);
  p.AddColourParameter("Projection line colour","Projection line colour","Projector and construction line colour",GH_ParamAccess.item,Color.Gray);
  p.AddIntegerParameter("Projection line width","Projection line width","Line width in pixels",GH_ParamAccess.item,1);
  p.AddIntegerParameter("Projection line pattern","Projection line pattern","0 Solid, 1 Dashed, 2 Dotted",GH_ParamAccess.item,0);
 }
}

public sealed class LegacyMongeTextStyle080:MongeSuiteStyle {
 public LegacyMongeTextStyle080():base("MongeTextStyle","TextStyle","Font, size, colour and offset of labels. Uses the nearest component of each style type independently."){}
 public override Guid ComponentGuid=>new Guid("c0e62384-2192-4312-882c-ad08548a9951");
 public override GH_Exposure Exposure=>GH_Exposure.hidden;
 internal override StylePart Part=>StylePart.Text;
 protected override Bitmap Icon=>MongeSuite.SuiteIcon.Mono(SuiteIcon.Create("textstyle"));
 protected override void RegisterInputParams(GH_InputParamManager p){
  p.AddTextParameter("Font","Font","Installed font family",GH_ParamAccess.item,"Arial");
  p.AddNumberParameter("Text size","Text size","Text height in viewport pixels",GH_ParamAccess.item,20);
  p.AddColourParameter("Text colour","Text colour","Label colour",GH_ParamAccess.item,Color.Black);
  p.AddNumberParameter("Text offset","Text offset","Label offset in viewport pixels",GH_ParamAccess.item,7);
 }
}

}
