/** Susunan rapor latihan (PRA-05): berapa lama tiap dusun menjawab, dibanding latihan sebelumnya. */
export type CatatanLatihan = {
  id: string; kode: string; dibuatPada: string;
  kirim: { dusun: string; waktu: string }[];
  tanda: { dusun: string; jenis: "DITERIMA" | "DIUMUMKAN"; waktu: string }[];
};
export type BarisRapor = { kode: string; nama: string; terima: number | null; umum: number | null; selisih: number | null };

/** Detik dari kabar latihan dikirim ke dusun sampai tanda pertama; null bila tidak menjawab. */
function detik(l: CatatanLatihan, dusun: string, jenis: "DITERIMA" | "DIUMUMKAN") {
  const kirim = l.kirim.filter((k) => k.dusun === dusun).map((k) => Date.parse(k.waktu));
  const tanda = l.tanda.filter((t) => t.dusun === dusun && t.jenis === jenis).map((t) => Date.parse(t.waktu));
  if (!kirim.length || !tanda.length) return null;
  return Math.max(0, Math.round((Math.min(...tanda) - Math.min(...kirim)) / 1000));
}

export function tengah(n: number[]) {
  if (!n.length) return null;
  const s = [...n].sort((a, b) => a - b);
  const i = Math.floor(s.length / 2);
  return s.length % 2 ? s[i] : Math.round((s[i - 1] + s[i]) / 2);
}

/** `semua` diurutkan dari latihan terbaru. */
export function susunRapor(semua: CatatanLatihan[], dusun: { kode: string; nama: string }[]) {
  return semua.map((l, i) => {
    const lama = semua[i + 1];
    const baris: BarisRapor[] = dusun.map((d) => {
      const terima = detik(l, d.kode, "DITERIMA");
      const dulu = lama ? detik(lama, d.kode, "DITERIMA") : null;
      return { kode: d.kode, nama: d.nama, terima, umum: detik(l, d.kode, "DIUMUMKAN"), selisih: terima !== null && dulu !== null ? terima - dulu : null };
    });
    const waktu = baris.flatMap((b) => (b.terima === null ? [] : [b.terima]));
    return { id: l.id, kode: l.kode, dibuatPada: l.dibuatPada, baris, menjawab: waktu.length, tengah: tengah(waktu) };
  });
}
