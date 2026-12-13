import type { Metadata, Viewport } from "next";
import logo from "../../public/logo.svg";
import "./globals.css";
import { DaftarServiceWorker } from "@/components/DaftarServiceWorker";
import { Pemberitahu } from "@/components/Pemberitahu";

export const metadata: Metadata = {
  title: "CALDERA",
  description: "Kabar resmi, tanda terima, dan bantuan sampai ke dusun.",
  manifest: "/manifest.webmanifest?v=kenti",
  icons: { icon: logo.src, apple: "/icon-192.png?v=kenti" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3d2b1f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        {children}
        <DaftarServiceWorker />
        <Pemberitahu />
      </body>
    </html>
  );
}
