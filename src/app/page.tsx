import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { Beranda } from "@/components/Beranda";
import "./beranda.css";

export const metadata: Metadata = {
  title: "CALDERA | Kabar resmi sampai ke dusun",
  description: "Tanda terima untuk kabar gunung api: BPBD melihat dusun mana yang belum menjawab.",
};

export default function Page() {
  // Bagian video muncul sendiri setelah berkasnya ditaruh di public/video lalu di-deploy.
  return <Beranda adaVideo={existsSync("public/video/caldera.mp4")} />;
}
