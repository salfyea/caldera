import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DaftarServiceWorker } from "@/components/DaftarServiceWorker";

export const metadata: Metadata = {
  title: "CALDERA",
  description: "Kabar resmi, tanda terima, dan bantuan sampai ke dusun.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111827",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        {children}
        <DaftarServiceWorker />
      </body>
    </html>
  );
}
