import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Build Claude Code — 从零实现浏览器版 AI 编程助手",
  description:
    "交互式教程：教你从零构建一个在浏览器中运行的 Claude Code 风格 AI 编程助手",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
