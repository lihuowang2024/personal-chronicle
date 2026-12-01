import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "至不渝 · 个人编年史",
  description: "盼此生，至不渝。记录不同身份下做过的事、写过的话。",
};

export const viewport: Viewport = {
  themeColor: "#06070d",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
