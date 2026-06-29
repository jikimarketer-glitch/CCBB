import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "시시비비",
  description: "CB쌤이 갈등의 원인과 화해 메시지를 정리해주는 서비스",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
