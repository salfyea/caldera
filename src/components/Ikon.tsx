/** Ikon garis (pengganti emoji), digambar sendiri. Selalu dekoratif: artinya ada di teks di sebelahnya. */
const JALUR = {
  centang: "M5 12.5l4.5 4.5L19 7.5",
  centang2: "M2 13l4 4 9-10M12 16l1 1 9-10",
  toa: "M3 10v4h3l7 5V5L6 10H3zM16 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11",
  peta: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14",
  jalan: "M7 3L4 21M17 3l3 18M12 4v3M12 11v3M12 18v3",
  pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.800 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  kotak: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  rumah: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6",
  lonceng: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  roda: "M4 7h16M4 12h16M4 17h16M9 5v4M15 10v4M8 15v4",
  kirim: "M4 12l16-8-6 17-3-7zM11 14l9-10",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  jam: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  seru: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v6M12 16.5h.01",
  dokumen: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6",
  pesan: "M4 5h16v11H9l-5 4z",
  bagikan: "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.6 10.500l6.8-4M8.6 13.500l6.8 4",
  lanjut: "M9 6l6 6-6 6",
  keluar: "M14 4H5v16h9M10 12h11M18 8l4 4-4 4",
  orang: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  putar: "M7 5l12 7-12 7z",
  nasi: "M3 12h18a9 9 0 0 1-18 0zM7 12a5 4 0 0 1 10 0",
  air: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z",
  obat: "M4 8h16v12H4zM9 8V5h6v3M12 11v6M9 14h6",
  selimut: "M4 6h16v12H4zM4 10h16M8 10v8",
  tenda: "M3 19L12 5l9 14zM9 19l3-5 3 5",
  masker: "M6 9l6-2 6 2v5c-2 3-4 4-6 4s-4-1-6-4zM6 10H3v2l3 2M18 10h3v2l-3 2M9 12h6M9 15h6",
  sabun: "M5 12h14v8H5zM9 12V8h4M13 8V5M17 6h.01M19 9h.01",
  ulang: "M4 9h11a5 5 0 0 1 0 10H9M4 9l4-4M4 9l4 4",
  segar: "M20 12a8 8 0 1 1-2.3-5.7M20 4v6h-6",
  menu: "M4 7h16M4 12h16M4 17h16",
  radar: "M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8M12 12h.01",
  tutup: "M6 6l12 12M18 6L6 18",
  cerah: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  awan: "M7 18a4.500 4.500 0 1 1 .8-8.900 5.500 5.500 0 0 1 10.600 1.400A3.800 3.800 0 0 1 17.500 18z",
  hujan: "M7 14a4 4 0 1 1 .8-7.900 5.500 5.500 0 0 1 10.500 1.400A3.300 3.300 0 0 1 17.500 14zM8 17l-1 3M13 17l-1 3M18 17l-1 3",
  petir: "M7 14a4 4 0 1 1 .8-7.900 5.500 5.500 0 0 1 10.500 1.400A3.300 3.300 0 0 1 17.500 14M13 12l-3 5h4l-3 5",
  kabut: "M4 8h13M7 12h13M4 16h12M9 20h9",
  map: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
} as const;

export type NamaIkon = keyof typeof JALUR;

export function Ikon({ nama, ukuran = 20, tebal = 2, className }: { nama: NamaIkon; ukuran?: number; tebal?: number; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} width={ukuran} height={ukuran} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={tebal} strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none" }}>
      <path d={JALUR[nama]} />
    </svg>
  );
}
