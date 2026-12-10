import type { Metadata } from "next";
import { Barlow, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";
import { Rail } from "@/components/rail";
import { Topline } from "@/components/topline";

const barlow = Barlow({ subsets: ["latin"], weight: ["400","500","600"], variable: "--font-barlow", display: "swap" });
const spline = Spline_Sans_Mono({ subsets: ["latin"], weight: ["400","500","600"], variable: "--font-spline", display: "swap" });

export const metadata: Metadata = {
  title: "Berth — container console",
  description:
    "Container and shipment console: boxes, voyages, port calls and holds, on a live database.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${barlow.variable} ${spline.variable}`} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var s=localStorage.getItem('berth-theme');var m=window.matchMedia('(prefers-color-scheme: light)').matches;document.documentElement.dataset.theme=(s==='light'||s==='dark')?s:(m?'light':'dark');}catch(e){}})();",
          }}
        />
        <div className="shell">
          <Rail />
          <div className="main">
            <Topline />
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
