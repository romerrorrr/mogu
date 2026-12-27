import type {Metadata, Viewport} from "next";
import "./globals.css";
export const metadata: Metadata={title:"mogu. — Your daily table",description:"A personal food companion, one delicious meal at a time.",applicationName:"mogu",manifest:"/manifest.webmanifest",appleWebApp:{capable:true,statusBarStyle:"default",title:"mogu"}};
export const viewport: Viewport={width:"device-width",initialScale:1,themeColor:"#f5f2e9"};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
