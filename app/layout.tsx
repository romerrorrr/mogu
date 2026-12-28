import type {Metadata, Viewport} from "next";
import "./globals.css";
import "../companion/companion.css";
import "./companion-integration.css";
// Installed iPhone apps select a native splash before the document is painted.
const iPhonePortraitSizes = [
  [375, 667, 2], [375, 812, 3], [390, 844, 3], [393, 852, 3],
  [402, 874, 3], [414, 896, 2], [414, 896, 3], [428, 926, 3],
  [430, 932, 3], [440, 956, 3],
] as const;
const startupImage = iPhonePortraitSizes.map(([width, height, scale]) => ({
  url: `/startup/iphone-${width * scale}x${height * scale}.png`,
  media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${scale}) and (orientation: portrait)`,
}));

export const metadata: Metadata={title:"mogu. — Your daily table",description:"A personal food companion, one delicious meal at a time.",applicationName:"mogu",manifest:"/manifest.webmanifest",appleWebApp:{capable:true,statusBarStyle:"default",title:"mogu",startupImage}};
export const viewport: Viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#b3d1c1"};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
