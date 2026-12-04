import type { Metadata } from "next";
import "./globals.css";

const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,300..700;1,14..32,300..700&family=Ubuntu+Mono:ital,wght@0,400;0,700;1,400&family=Oranienbaum&family=Geist+Mono:wght@400;500&display=swap";
const ICONS_URL =
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,300,0,0&display=block";

export const metadata: Metadata = {
  title: "Stargem",
  description: "Stargem соединяет ИИ-агента для разработки с маркетплейсом токенов.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS_URL} />
        <link rel="stylesheet" href={ICONS_URL} />
      </head>
      <body>{children}</body>
    </html>
  );
}
