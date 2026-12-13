import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NUTN Island 南大島｜國立臺南大學 2.5D 校園探索",
  description:
    "免下載的 2.5D RPG 虛擬校園！探索南大 6 大學院、21 個學系，完成性向試煉、收集校園圖鑑，並與線上學長姐即時交流。",
  keywords: [
    "國立臺南大學",
    "NUTN",
    "南大島",
    "大學招生",
    "校園探索",
    "性向測驗",
    "2.5D",
    "RPG",
  ],
  authors: [{ name: "NUTN Island Team" }],
  openGraph: {
    title: "NUTN Island 南大島",
    description: "一起登上南大島，把升學探索變成一場冒險。",
    type: "website",
    locale: "zh_TW",
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#173b34",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700;800;900&family=Outfit:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
