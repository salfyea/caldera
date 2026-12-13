"use client";

import { AbsenWarga } from "@/components/AbsenWarga";
import { Dasbor } from "@/components/Dasbor";

export default function HalamanAbsen() {
  return (
    <Dasbor judul="Absen warga" pose="waspada" sapa="Yang belum melapor tampil paling dulu. Dahulukan mereka.">
      <AbsenWarga url="/api/absen" />
    </Dasbor>
  );
}
