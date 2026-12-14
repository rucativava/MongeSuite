using System;
using System.Drawing;
using System.Linq;
using Grasshopper.Kernel;
namespace MongeSuite {
internal enum StylePart {Legacy,Text,Geometry,Display}
internal sealed class SuiteAppearance {
 public string Font="Arial";public double TextSize=20,TextOffset=7,PointDiameter=50,DotDiameter=16;
 public int LineWidth=1,CurveWidth=2,Pattern=0,Markers=0,PointStroke=1;
 public bool PerspectivePHP=true,PerspectivePFP=true,PerspectivePPP=false,LinesPPP=true,LinesPHP=true,LinesPFP=true,LinesFold=true,Original=true,ProjectionLines=true,Labels=true;
 public Color OriginalColour=Color.Black,TextColour=Color.Black,LineColour=Color.Black;
 public Color PHP=SuitePalette.PHP,PFP=SuitePalette.PFP,PPP=SuitePalette.PPP;
 internal static int NearestIndex(PointF owner,PointF[] positions,int[] parts,bool[] enabled,int requested){
  int index=-1;double best=double.PositiveInfinity;
  for(int i=0;i<positions.Length;i++)if(enabled[i]&&parts[i]==requested){
   double distance=Math.Pow(positions[i].X-owner.X,2)+Math.Pow(positions[i].Y-owner.Y,2);
   if(distance<best){best=distance;index=i;}
  }return index;
 }
 static MongeSuiteStyle Nearest(GH_Component owner,StylePart part){
  var styles=owner.OnPingDocument()?.Objects.OfType<MongeSuiteStyle>().ToArray();if(styles==null||styles.Length==0)return null;
  int i=NearestIndex(owner.Attributes?.Pivot??new PointF(),styles.Select(s=>s.Attributes?.Pivot??new PointF()).ToArray(),styles.Select(s=>(int)s.Part).ToArray(),styles.Select(s=>!s.Locked&&s.Valid).ToArray(),(int)part);
  return i<0?null:styles[i];
 }
 internal static MongeSuiteStyle Chosen(GH_Component owner,StylePart part){
  if(part==StylePart.Legacy&&Nearest(owner,StylePart.Text)!=null&&Nearest(owner,StylePart.Geometry)!=null&&Nearest(owner,StylePart.Display)!=null)return null;
  return Nearest(owner,part);
 }
 internal static SuiteAppearance Find(GH_Component owner){
  var legacy=Nearest(owner,StylePart.Legacy);var text=Nearest(owner,StylePart.Text);var geometry=Nearest(owner,StylePart.Geometry);var display=Nearest(owner,StylePart.Display);
  if(legacy==null&&text==null&&geometry==null&&display==null)return null;
  return Compose(Capture(legacy),Capture(text),Capture(geometry),Capture(display));
 }
 internal static SuiteAppearance Capture(MongeSuiteStyle s){
  if(s==null)return null;
  return new SuiteAppearance{Font=s.Font,TextSize=s.TextSize,TextOffset=s.TextOffset,TextColour=s.TextColour,
   LineWidth=s.LineWidth,CurveWidth=s.CurveWidth,Pattern=s.Pattern,Markers=s.Markers,PointStroke=s.PointStroke,PointDiameter=s.PointDiameter,DotDiameter=s.DotDiameter,
   OriginalColour=s.OriginalColour,LineColour=s.LineColour,PHP=s.PHP,PFP=s.PFP,PPP=s.PPP,
   PerspectivePHP=s.PerspectivePHP,PerspectivePFP=s.PerspectivePFP,PerspectivePPP=s.PerspectivePPP,
   LinesPPP=s.LinesPPP,LinesPHP=s.LinesPHP,LinesPFP=s.LinesPFP,LinesFold=s.LinesFold,Original=s.Original,ProjectionLines=s.ProjectionLines,Labels=s.Labels};
 }
 internal static SuiteAppearance Compose(SuiteAppearance legacy,SuiteAppearance text,SuiteAppearance geometry,SuiteAppearance display){
  var result=legacy==null?new SuiteAppearance():(SuiteAppearance)legacy.MemberwiseClone();
  if(text!=null){result.Font=text.Font;result.TextSize=text.TextSize;result.TextOffset=text.TextOffset;result.TextColour=text.TextColour;}
  if(geometry!=null){result.LineWidth=geometry.LineWidth;result.CurveWidth=geometry.CurveWidth;result.Pattern=geometry.Pattern;result.Markers=geometry.Markers;
   result.PointStroke=geometry.PointStroke;result.PointDiameter=geometry.PointDiameter;result.DotDiameter=geometry.DotDiameter;
   result.OriginalColour=geometry.OriginalColour;result.LineColour=geometry.LineColour;result.PHP=geometry.PHP;result.PFP=geometry.PFP;result.PPP=geometry.PPP;}
  if(display!=null){result.PerspectivePHP=display.PerspectivePHP;result.PerspectivePFP=display.PerspectivePFP;result.PerspectivePPP=display.PerspectivePPP;
   result.LinesPPP=display.LinesPPP;result.LinesPHP=display.LinesPHP;result.LinesPFP=display.LinesPFP;result.LinesFold=display.LinesFold;
   result.Original=display.Original;result.ProjectionLines=display.ProjectionLines;result.Labels=display.Labels;}
  return result;
 }
}
}
