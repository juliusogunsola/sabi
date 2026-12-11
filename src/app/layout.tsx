import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sabi — Course answers with real APA sources",
  description:
    "Sabi is an AI chat app for Nigerian undergraduates. It answers course questions and helps with research, and every factual answer shows real sources in APA style.",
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
