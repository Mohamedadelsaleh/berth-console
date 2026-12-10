import type { Metadata } from "next";
import { Anybody, Azeret_Mono } from "next/font/google";
import "./globals.css";
import { Topline } from "@/components/topline";

const anybody = Anybody({ subsets: ["latin"], variable: "--font-anybody", display: "swap", axes: ["wdth"] });
const azeret = Azeret_Mono({ subsets: ["latin"], weight: ["400","500","600","700"], variable: "--font-azeret", display: "swap" });

export const metadata: Metadata = {
  title: "Berth — container console",
  description:
    "Container and shipment console: boxes, voyages, port calls and holds, on a live database.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${anybody.variable} ${azeret.variable}`} suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var s=localStorage.getItem('berth-theme');var m=window.matchMedia('(prefers-color-scheme: light)').matches;document.documentElement.dataset.theme=(s==='light'||s==='dark')?s:(m?'light':'dark');}catch(e){}})();",
          }}
        />
        <Topline />
        {children}
      </body>
    </html>
  );
}
