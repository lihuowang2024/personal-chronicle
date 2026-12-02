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

// 整页导航（目录里的原生链接）会重新加载文档，React 水合在慢网络下可能要十几秒。
// 因此字幕用一段同步内联脚本在文档解析阶段就显示，不依赖任何 JS chunk 或水合。
const NAV_BOOT_SCRIPT = `
(function(){
  try{
    if(sessionStorage.getItem('chronicle_nav_loading')==='1'){
      sessionStorage.removeItem('chronicle_nav_loading');
      document.documentElement.classList.add('nav-loading-active');
      setTimeout(function(){ document.documentElement.classList.remove('nav-loading-active'); }, 1250);
    }
  }catch(e){}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <script dangerouslySetInnerHTML={{ __html: NAV_BOOT_SCRIPT }} />
        {/* 整页导航专用的静态字幕层：默认隐藏，仅由上面的内联脚本点亮 */}
        <div className="page-loading page-loading-static" aria-hidden="true">
          <div className="page-loading-scan" />
          <div className="page-loading-term">
            <div className="page-loading-head">
              <span className="page-loading-lamp" />
              <b>DATA LINK / 数据加载中</b>
              <span className="page-loading-code">LOADING…</span>
            </div>
            <div className="page-loading-lines">
              <p>&gt; ESTABLISHING LINK · 正在建立数据链路</p>
              <p>&gt; 载入档案数据 / LOADING ARCHIVE</p>
              <p>&gt; 校验霓虹索引 / VERIFYING INDEX</p>
              <p className="page-loading-ok">&gt; READY · 链路就绪</p>
            </div>
            <div className="page-loading-track"><i /></div>
            <div className="page-loading-foot">CHRONICLE SYSTEM · 请勿断开连接</div>
          </div>
        </div>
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
