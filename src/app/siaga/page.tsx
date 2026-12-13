import type { Metadata } from "next";
import "../beranda.css";
import { Siaga } from "@/components/Siaga";

export const metadata: Metadata = { title: "Siaga bencana gunung api | CALDERA", description: "Tas siaga, langkah saat erupsi, cerita Semeru, dan kuis singkat." };

export default function Page() {
  return <Siaga />;
}
