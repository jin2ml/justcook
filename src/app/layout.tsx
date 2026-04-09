import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "JustCook",
  description: "给自己和家人使用的家庭点菜与菜谱系统"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
