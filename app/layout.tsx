import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily ASMR Drops",
  description: "A calming agent delivering a new soothing short every day at 1 PM.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg"
  }
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
