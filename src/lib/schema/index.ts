// Skema Zod = kontrak API (AGENTS.md B5). Dipakai server dan klien.
import { z } from "zod";

export const KATEGORI_BANTUAN = [
  "PANGAN",
  "AIR_BERSIH",
  "OBAT_KESEHATAN",
  "SELIMUT_PAKAIAN",
  "TERPAL_TENDA",
  "MASKER",
  "KEBERSIHAN",
  "LAINNYA",
] as const;
export const KategoriBantuan = z.enum(KATEGORI_BANTUAN);
export type KategoriBantuanKode = z.infer<typeof KategoriBantuan>;

export const LABEL_KATEGORI: Record<KategoriBantuanKode, string> = {
  PANGAN: "Pangan",
  AIR_BERSIH: "Air bersih",
  OBAT_KESEHATAN: "Obat dan kesehatan",
  SELIMUT_PAKAIAN: "Selimut dan pakaian",
  TERPAL_TENDA: "Terpal dan tenda",
  MASKER: "Masker",
  KEBERSIHAN: "Perlengkapan kebersihan",
  LAINNYA: "Lainnya",
};

export const Atribusi = z.object({
  sumber: z.string(),
  waktuData: z.string(),
  diambilPada: z.string(),
  keterangan: z.string(),
  segar: z.boolean(),
  simulasi: z.boolean(),
  tanggalAsliData: z.string().optional(),
});
export type AtribusiT = z.infer<typeof Atribusi>;

export const Galat = z.object({
  error: z.object({
    kode: z.enum(["VALIDASI", "TIDAK_LOGIN", "DILARANG", "TIDAK_ADA", "TERLALU_SERING", "SERVER"]),
    pesan: z.string(),
    field: z.string().optional(),
  }),
});

export const StatusTanda = z.enum(["BELUM_DIKIRIM", "DITERIMA", "DIUMUMKAN", "DIAM"]);
export type StatusTandaT = z.infer<typeof StatusTanda>;

export const StatusKejadian = z.enum(["ACTUAL", "EXERCISE", "SIMULASI"]);

export const LoginRes = z.object({
  akun: z.object({ id: z.string(), peran: z.string(), nama: z.string() }),
});

export const StatusRes = z.object({
  gunung: z.object({ kode: z.string(), nama: z.string() }),
  status: z.object({ teksResmi: z.string(), berlakuSejak: z.string() }),
  varTerakhir: z.object({
    teksResmi: z.string(),
    rekomendasiResmi: z.string(),
    periode: z.string(),
  }),
  atribusi: Atribusi,
});

export const KejadianRes = z.object({
  id: z.string(),
  kode: z.string(),
  status: StatusKejadian,
  sumber: z.string(),
  teksResmi: z.string(),
  sha256: z.string(),
  dibuatPada: z.string(),
  tanggalAsliData: z.string().optional(),
  lini: z.array(
    z.object({
      waktu: z.string(),
      jenis: z.string(),
      dusun: z.string().optional(),
      ke: z.string().optional(),
      jalur: z.string().optional(),
    }),
  ),
  atribusi: Atribusi,
});

export const KadesRes = z.object({
  dusun: z.object({ kode: z.string(), nama: z.string(), jumlahRumah: z.number().int() }),
  peran: z.enum(["R4", "R5"]),
  kejadianAktif: z
    .object({
      id: z.string(),
      kode: z.string(),
      status: StatusKejadian,
      teksResmi: z.string(),
      sha256: z.string(),
      tandaSaya: z.enum(["BELUM", "DITERIMA", "DIUMUMKAN"]),
      tautanWarga: z.string(),
      teksBagikanWa: z.string(),
    })
    .nullable(),
  isianManual: z.object({ jumlahRumah: z.number().int(), waktu: z.string() }).nullable(),
  dropping: z
    .array(
      z.object({
        id: z.string(),
        nama: z.string(),
        totalPaket: z.number().int(),
        isi: z.array(z.object({ kategori: KategoriBantuan, jumlahPaket: z.number().int() })),
        tiba: z.boolean(),
      }),
    )
    .default([]),
  atribusi: Atribusi,
});

export const TandaReq = z.object({ kejadianId: z.string(), jenis: z.enum(["DITERIMA", "DIUMUMKAN"]) });
export const TandaRes = z.object({ ok: z.boolean(), tandaSaya: z.enum(["BELUM", "DITERIMA", "DIUMUMKAN"]) });

export const IsianManualReq = z.object({
  kejadianId: z.string(),
  jumlahRumah: z.number().int().min(0),
});

export const PetaDiamRes = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(
    z.object({
      type: z.literal("Feature"),
      geometry: z.object({ type: z.literal("Point"), coordinates: z.tuple([z.number(), z.number()]) }),
      properties: z.object({
        kode: z.string(),
        nama: z.string(),
        status: StatusTanda,
        urutanKirim: z.number().int(),
        diAreaCap: z.boolean(),
        labelKrb: z.string(),
        jumlahRumah: z.number().int(),
        bacaWarga: z.union([z.number().int(), z.literal("<3")]),
        isianManual: z.number().int(),
        perluDidatangi: z.boolean(),
        petugasDikirim: z.boolean().optional(),
      }),
    }),
  ),
  atribusi: Atribusi,
});

export const StatusDistribusi = z.enum(["DISIAPKAN", "TERSEDIA", "HABIS", "SELESAI"]);

export const TitikAmbil = z.object({
  id: z.string(),
  nama: z.string(),
  lat: z.number(),
  lng: z.number(),
  jadwal: z.string(),
  jenisBantuan: z.array(KategoriBantuan),
  statusDistribusi: StatusDistribusi.optional(),
  dikonfirmasiPada: z.string(),
});

export const WargaRes = z.object({
  dusun: z.object({ kode: z.string(), nama: z.string() }),
  kabar: z
    .object({
      kejadianId: z.string(),
      status: StatusKejadian,
      teksResmi: z.string(),
      sha256: z.string(),
    })
    .nullable(),
  titikKumpul: z.array(z.object({ nama: z.string(), lat: z.number(), lng: z.number() })),
  titikAmbil: z.array(TitikAmbil),
  atribusi: Atribusi,
  // Opsional supaya simpanan luring lama tetap terbaca.
  titikLain: z.array(z.object({ nama: z.string(), lat: z.number(), lng: z.number() })).optional(),
  ruasTutup: z.array(z.array(z.tuple([z.number(), z.number()]))).optional(),
});

export const BacaReq = z.object({ kejadianId: z.string(), jenis: z.enum(["BACA", "DI_TITIK_KUMPUL"]) });

export const RuasReq = z.object({
  ruasId: z.string(),
  status: z.enum(["TUTUP", "BUKA"]),
  sumber: z.string().min(3).max(100),
  waktu: z.string(),
  catatan: z.string().max(200).optional(),
});

export const RuasRes = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(
    z.object({
      type: z.literal("Feature"),
      geometry: z.object({ type: z.literal("LineString"), coordinates: z.array(z.tuple([z.number(), z.number()])) }),
      properties: z.object({
        status: z.enum(["TUTUP", "BUKA"]),
        sumber: z.string(),
        waktu: z.string(),
        pengisi: z.string(),
        simulasi: z.boolean(),
      }),
    }),
  ),
});

export const OpsiTitikRes = z.object({
  skenario: z.string(),
  label: z.string(),
  totalPaket: z.number().int(),
  opsi: z.array(
    z.object({
      id: z.string(),
      titik: z.array(z.object({ id: z.string(), lat: z.number(), lng: z.number(), paket: z.number().int(), nama: z.string().optional(), krb: z.string().optional() })),
      wargaTerlayani: z.number().int(),
      wargaBelumTerlayani: z.number().int(),
      kekuranganPerPermukiman: z.array(z.object({ permukiman: z.string(), kurangPaket: z.number().int() })),
    }),
  ),
  atribusiOsm: z.string(),
});

export const DroppingReq = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    sumberLokasi: z.enum(["GPS", "PETA"]),
    dusunTujuan: z.string(),
    nama: z.string().min(2).max(60).optional(),
    isi: z
      .array(
        z.object({
          kategori: KategoriBantuan,
          jumlahPaket: z.number().int().min(1).max(10000),
          keterangan: z.string().max(50).optional(),
        }),
      )
      .min(1),
  })
  .superRefine((v, ctx) => {
    const lihat = new Set<string>();
    v.isi.forEach((i, n) => {
      if (lihat.has(i.kategori)) {
        ctx.addIssue({ code: "custom", message: "kategori ganda", path: ["isi", n, "kategori"] });
      }
      lihat.add(i.kategori);
      if (i.kategori === "LAINNYA" && !i.keterangan?.trim()) {
        ctx.addIssue({ code: "custom", message: "keterangan wajib", path: ["isi", n, "keterangan"] });
      }
    });
  });
export const DroppingRes = z.object({ id: z.string(), totalPaket: z.number().int() });

export const KonfirmasiReq = z.object({ tiba: z.literal(true), jadwalAmbil: z.string().min(3).max(100) });
export const KonfirmasiRes = z.object({ ok: z.boolean(), teksBagikanWa: z.string() });
