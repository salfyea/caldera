import type { Metadata } from "next";
import "../beranda.css";
import { Cari } from "@/components/Cari";

export const metadata: Metadata = { title: "Cari warga lewat Bluetooth | CALDERA", description: "Kalau belum sampai pos pengungsian: cara kerja dan cara pasang aplikasi CALDERA." };

export default function Page() {
  return <Cari />;
}
