import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2026 Year of the Horse - Chinese New Year Wishes",
  description: "Send and receive festive wishes for the Year of the Horse 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh">
      <body
        className="antialiased"
      >
        {children}
      </body>
    </html>
  );
}
