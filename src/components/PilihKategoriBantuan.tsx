"use client";

import { KATEGORI_BANTUAN, LABEL_KATEGORI, type KategoriBantuanKode } from "@/lib/schema";
import { IKON_KATEGORI } from "./ChipKategori";
import { Ikon } from "./Ikon";

export type IsiBantuan = Partial<Record<KategoriBantuanKode, { jumlah: number; keterangan: string }>>;

export const totalPaket = (isi: IsiBantuan) => Object.values(isi).reduce((a, v) => a + (v?.jumlah ?? 0), 0);

/** PASCA-04: 8 kategori, centang + jumlah 1..10.000; LAINNYA wajib keterangan maks 50. */
export function PilihKategoriBantuan({ nilai, onUbah }: { nilai: IsiBantuan; onUbah: (n: IsiBantuan) => void }) {
  const ubah = (k: KategoriBantuanKode, v: { jumlah: number; keterangan: string } | undefined) => {
    const n = { ...nilai };
    if (v) n[k] = v;
    else delete n[k];
    onUbah(n);
  };

  return (
    <div className="tumpuk">
      {KATEGORI_BANTUAN.map((k) => {
        const v = nilai[k];
        const id = `kat-${k}`;
        return (
          <div key={k} className="kartu tumpuk" style={v ? { borderColor: "var(--kopi)", borderWidth: 2 } : undefined}>
            <label htmlFor={id} style={{ display: "flex", gap: 12, alignItems: "center", minHeight: 44, fontWeight: 700 }}>
              <input
                id={id}
                type="checkbox"
                style={{ width: 28, height: 28, accentColor: "var(--kopi)" }}
                checked={!!v}
                onChange={(e) => ubah(k, e.target.checked ? { jumlah: 1, keterangan: "" } : undefined)}
              />
              <span className="ubin"><Ikon nama={IKON_KATEGORI[k]} ukuran={24} /></span>
              {LABEL_KATEGORI[k]}
            </label>
            {v && (
              <>
                <div className="baris-angka" style={{ gridTemplateColumns: "56px 1fr 56px" }}>
                  <button type="button" aria-label={`Kurangi ${LABEL_KATEGORI[k]}`} onClick={() => ubah(k, { ...v, jumlah: Math.max(1, v.jumlah - 1) })}>−</button>
                  <input
                    className="angka-besar"
                    style={{ fontSize: 28, minHeight: 56 }}
                    inputMode="numeric"
                    aria-label={`Jumlah paket ${LABEL_KATEGORI[k]}`}
                    value={String(v.jumlah)}
                    onChange={(e) => ubah(k, { ...v, jumlah: Math.min(10000, Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1)) })}
                  />
                  <button type="button" aria-label={`Tambah ${LABEL_KATEGORI[k]}`} onClick={() => ubah(k, { ...v, jumlah: Math.min(10000, v.jumlah + 1) })}>+</button>
                </div>
                {k === "LAINNYA" && (
                  <input
                    aria-label="Keterangan lainnya"
                    placeholder="Tulis isinya, misalnya senter"
                    maxLength={50}
                    value={v.keterangan}
                    onChange={(e) => ubah(k, { ...v, keterangan: e.target.value })}
                    className="isian"
                  />
                )}
              </>
            )}
          </div>
        );
      })}
      <p style={{ margin: 0, fontWeight: 800, fontSize: 20 }}>Total: {totalPaket(nilai)} paket</p>
    </div>
  );
}
