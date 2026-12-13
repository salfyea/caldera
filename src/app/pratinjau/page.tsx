import type { Metadata } from "next";

export const metadata: Metadata = { title: "Pratinjau aplikasi warga | CALDERA" };

/** Untuk meninjau di laptop: layar aplikasi warga seukuran HP. Radar Bluetooth hanya ada di APK. */
export default function Pratinjau() {
  return (
    <main className="bingkai-hp">
      <div>
        <h1>Pratinjau aplikasi warga</h1>
        <p className="kecil">Menu bawah sama seperti di APK. Radar Bluetooth hanya berjalan di HP Android.</p>
      </div>
      <iframe src="/w/DSN01?app=1" title="Aplikasi warga seukuran HP" allow="geolocation" />
    </main>
  );
}
