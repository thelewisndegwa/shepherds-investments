import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Shepherds Investments",
  description: "Member contributions for Shepherds Investments, in Kenyan shillings.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
