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
      create: { kode: r.kode, nama: r.nama, lat: +r.lat, lng: +r.lng, jumlahRumah: +r.jumlah_rumah, labelKrb: r.label_krb || null, diAreaCap: r.di_area_cap === "true", urutanKirim: +r.urutan_kirim, desaId: r.desa_id },
      update: { nama: r.nama, desaId: r.desa_id, lat: +r.lat, lng: +r.lng, jumlahRumah: +r.jumlah_rumah, diAreaCap: r.di_area_cap === "true", urutanKirim: +r.urutan_kirim },
    });
  }
  const kontak = parseCsv(fs.readFileSync("data/sintetis/kontak.csv", "utf-8"));
  const baru = (await db.kontak.count()) === 0;
  for (const r of kontak) {
    const kunci = { dusunKode: r.dusun_kode, peran: r.peran as "R4", urutan: +r.urutan };
    if (baru) await db.kontak.create({ data: { ...kunci, nama: r.nama, nomor: r.nomor } });
    // Basis data lama: hanya nama contoh yang diperbarui. Nomor (mis. HP uji tim) dibiarkan.
    else await db.kontak.updateMany({ where: { ...kunci, nama: { endsWith: "(fiktif)" } }, data: { nama: r.nama } });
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
  // Warga fiktif supaya daftar absen demo tidak kosong. PIN "-" tidak bisa dipakai masuk.
  const warga = ["Bu Sumi", "Pak Darto", "Mbah Karti", "Mas Yudi", "Mbak Rina", "Pak Slamet"];
  for (const [i, nama] of warga.entries()) {
    const nomor = `08000000000${i + 1}`;
    await db.warga.upsert({ where: { nomor }, create: { nama: `${nama} (fiktif)`, nomor, hashPin: "-", dusunKode: "DSN01" }, update: {} });
  }

  console.log(`seed selesai: ${dusun.length} dusun, ${akun.length} akun`);
}

main().finally(() => db.$disconnect());
