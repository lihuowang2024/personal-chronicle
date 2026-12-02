import type { Metadata, Viewport } from "next";
import "./globals.css";
import MusicPlayer from "@/components/MusicPlayer";
import ParticleStage from "@/components/ParticleStage";
import NeonTrail from "@/components/NeonTrail";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "至不渝 · 个人编年史",
  description: "盼此生，至不渝。记录不同身份下做过的事、写过的话。",
};

export const viewport: Viewport = {
  themeColor: "#04050b",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="cables" aria-hidden="true">
          <div className="cable cable-1" />
          <div className="cable cable-2" />
          <div className="cable cable-3" />
          <span className="cable-node n1" />
          <span className="cable-node n2" />
          <span className="cable-node n3" />
        </div>
        {children}
        <NeonTrail />
        <PageTransition />
        <MusicPlayer />
        <ParticleStage />
      </body>
    </html>
  );
}
