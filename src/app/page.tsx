import type { Metadata } from "next";
import { Beranda } from "@/components/Beranda";
import "./beranda.css";

export const metadata: Metadata = {
  title: "CALDERA | Kabar resmi sampai ke dusun",
  description: "Tanda terima untuk kabar gunung api: BPBD melihat dusun mana yang belum menjawab.",
};

export default function Page() {
  return <Beranda />;
}
