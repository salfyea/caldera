// Impor data sintetis (PRA-01) + akun demo. Sandi akun dari SEED_SANDI atau diacak
// dan ditulis ke data/privat/akun-seed.txt (diabaikan git). Jangan commit sandi.
import { PrismaClient } from "@prisma/client";
import { hash } from "@node-rs/argon2";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import { parseCsv } from "../src/lib/csv";

const db = new PrismaClient();

async function main() {
  const dusun = parseCsv(fs.readFileSync("data/sintetis/dusun.csv", "utf-8"));
  for (const r of dusun) {
    await db.dusun.upsert({
      where: { kode: r.kode },
      create: { kode: r.kode, nama: r.nama, lat: +r.lat, lng: +r.lng, jumlahRumah: +r.jumlah_rumah, labelKrb: r.label_krb.startsWith("<") ? null : r.label_krb, diAreaCap: r.di_area_cap === "true", urutanKirim: +r.urutan_kirim, desaId: r.desa_id },
      update: { nama: r.nama, desaId: r.desa_id },
    });
  }
  if ((await db.kontak.count()) === 0) {
    for (const r of parseCsv(fs.readFileSync("data/sintetis/kontak.csv", "utf-8"))) {
      await db.kontak.create({ data: { dusunKode: r.dusun_kode, peran: r.peran as "R4", nama: r.nama, nomor: r.nomor, urutan: +r.urutan } });
    }
  }
  const sandi = process.env.SEED_SANDI ?? randomBytes(9).toString("base64url");
  const akun = [
    ["admin@contoh.id", "R1", "Admin (fiktif)"],
    ["rina.bpbd@contoh.id", "R2", "Rina (fiktif)"],
    ["anwar.desa@contoh.id", "R3", "Anwar (fiktif)"],
    ["siti.relawan@contoh.id", "R6", "Siti (fiktif)"],
  ] as const;
  const h = await hash(sandi, { algorithm: 2 });
  for (const [email, peran, nama] of akun) {
    await db.akun.upsert({ where: { email }, create: { email, peran, nama, hashSandi: h, desaId: peran === "R3" ? "SUMBERWULUH" : null }, update: { hashSandi: h } });
  }
  if (!process.env.SEED_SANDI) {
    fs.mkdirSync("data/privat", { recursive: true });
    fs.writeFileSync("data/privat/akun-seed.txt", `Sandi semua akun demo: ${sandi}\n${akun.map((a) => a[0]).join("\n")}\n`);
  }
  console.log(`seed selesai: ${dusun.length} dusun, ${akun.length} akun`);
}

main().finally(() => db.$disconnect());
