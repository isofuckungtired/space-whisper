import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nutn-island.vercel.app";
const title = "NUTN Island 南大島｜國立臺南大學 2.5D 校園探索";
const description =
  "免下載的 2.5D RPG 虛擬校園。探索國立臺南大學 6 大學院、21 系＋1 學位學程，完成性向試煉、收集校園圖鑑，和 AI 學長姐一起找到適合你的系。";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: title,
    template: "%s｜NUTN Island 南大島",
  },
  description,
  applicationName: "NUTN Island 南大島",
  keywords: [
    "國立臺南大學",
    "NUTN",
    "南大島",
    "大學招生",
    "校園探索",
    "性向測驗",
    "2.5D",
    "RPG",
    "台南大學系所",
  ],
  authors: [{ name: "NUTN Island" }],
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "zh_TW",
    url: "/",
    siteName: "NUTN Island 南大島",
    images: [
      {
        url: "/og.svg",
        width: 1200,
        height: 630,
        alt: "NUTN Island 南大島 - 國立臺南大學 2.5D 校園探索",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.svg"],
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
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
