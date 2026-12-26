
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RoastMyPortfolio — Your Portfolio Deserves Better",
  description:
    "Get an honest review of your developer portfolio. Discover weaknesses, improve your presentation, and stand out.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
