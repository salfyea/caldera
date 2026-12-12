import "server-only";
import { createTransport } from "nodemailer";
import { sendNotification, setVapidDetails } from "web-push";
import { db } from "../db";
import { buatUndangan } from "../auth/undangan";
import { catatAudit } from "../audit";

const baseUrl = () => (process.env.PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const batas = 12000;
const http = async (url: string, init: RequestInit) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(batas) });
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
};
const digits = (s: string) => s.replace(/\D/g, "");

async function kirimEmail(to: string, subject: string, text: string, id: string) {
  const mode = process.env.EMAIL_DRIVER || "simulasi";
  if (mode === "simulasi") return "SIMULATED";
  if (mode === "resend") {
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) return "WAITING";
    await http("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": id }, body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }) });
    return "SENT";
  }
  if (mode === "smtp") {
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.EMAIL_FROM) return "WAITING";
    const transport = createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 465), secure: Number(process.env.SMTP_PORT || 465) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
    await transport.sendMail({ from: process.env.EMAIL_FROM, to, subject, text, headers: { "X-Caldera-Delivery": id } });
    transport.close();
    return "SENT";
  }
  throw new Error("EMAIL_DRIVER_INVALID");
}

async function kirimWa(to: string, text: string) {
  const mode = process.env.WA_DRIVER || "simulasi";
  if (mode === "simulasi") return "SIMULATED";
  if (mode === "wppconnect") {
    const { WPP_BASE_URL, WPP_SESSION, WPP_TOKEN } = process.env;
    if (!WPP_BASE_URL || !WPP_SESSION || !WPP_TOKEN) return "WAITING";
    const url = new URL(`/api/${encodeURIComponent(WPP_SESSION)}/send-message`, WPP_BASE_URL);
    await http(url.toString(), { method: "POST", headers: { Authorization: `Bearer ${WPP_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ phone: digits(to), isGroup: false, message: text }) });
    return "SENT";
  }
  if (mode === "meta") {
    const { META_WA_TOKEN, META_WA_PHONE_ID, META_WA_TEMPLATE } = process.env;
    if (!META_WA_TOKEN || !META_WA_PHONE_ID || !META_WA_TEMPLATE) return "WAITING";
    const version = process.env.META_WA_API_VERSION || "v23.0";
    await http(`https://graph.facebook.com/${version}/${encodeURIComponent(META_WA_PHONE_ID)}/messages`, { method: "POST", headers: { Authorization: `Bearer ${META_WA_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: digits(to), type: "template", template: { name: META_WA_TEMPLATE, language: { code: process.env.META_WA_LANGUAGE || "id" }, components: [{ type: "body", parameters: [{ type: "text", text }] }] } }) });
    return "SENT";
  }
  throw new Error("WA_DRIVER_INVALID");
}

async function kirimPush(jenis: string, id: string, title: string, body: string, url: string) {
  const subs = await db.langgananPush.findMany({ where: { penerimaJenis: jenis, penerimaId: id } });
  if (!subs.length) return "WAITING";
  if (!process.env.VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY || !process.env.VAPID_SUBJECT) return "WAITING";
  setVapidDetails(process.env.VAPID_SUBJECT, process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  let terkirim = 0;
  for (const s of subs) {
    try {
      await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title, body, url }), { TTL: 3600, urgency: "high" });
      terkirim++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.langgananPush.delete({ where: { id: s.id } });
      else throw e;
    }
  }
  return terkirim ? "SENT" : "WAITING";
}

export async function prosesPengiriman(limit = 30) {
  const now = new Date();
  const daftar = await db.pengirimanNotifikasi.findMany({ where: { kanal: { not: "SMS" }, status: { in: ["PENDING", "WAITING", "SENDING"] }, cobaPada: { lte: now } }, orderBy: [{ status: "asc" }, { cobaPada: "asc" }], take: limit });
  for (const p of daftar) {
    const claimed = await db.pengirimanNotifikasi.updateMany({ where: { id: p.id, status: p.status, cobaPada: { lte: now } }, data: { status: "SENDING", cobaPada: new Date(Date.now() + 60000), percobaan: { increment: 1 } } });
    if (!claimed.count) continue;
    try {
      const n = await db.notifikasi.findUniqueOrThrow({ where: { id: p.notifikasiId } });
      // Kabar lama tidak dikirim sebagai notifikasi ke HP yang baru berlangganan.
      if (p.kanal === "PUSH" && Date.now() - n.dibuatPada.getTime() > 3600_000) {
        await db.pengirimanNotifikasi.update({ where: { id: p.id }, data: { status: "FAILED", kodeGalat: "KEDALUWARSA" } });
        continue;
      }
      let status: "SENT" | "SIMULATED" | "WAITING" = "WAITING";
      const url = n.penerimaJenis === "KONTAK" ? `${baseUrl()}/k/${await buatUndangan(n.penerimaId)}` : n.penerimaJenis === "DUSUN" ? `${baseUrl()}/w/${encodeURIComponent(n.penerimaId)}?dari=notifikasi` : `${baseUrl()}/notifikasi`;
      if (p.kanal === "PUSH") status = await kirimPush(n.penerimaJenis, n.penerimaId, n.judul, n.judul.startsWith("UJI") ? "Ini latihan, bukan kejadian. Buka lalu jawab." : "Ada kabar resmi baru. Buka untuk membaca teks lengkapnya.", url);
      if (p.kanal === "EMAIL") {
        const to = n.penerimaJenis === "KONTAK" ? (await db.kontak.findUnique({ where: { id: n.penerimaId } }))?.email : (await db.akun.findUnique({ where: { id: n.penerimaId } }))?.email;
        if (to) status = await kirimEmail(to, n.judul, `${n.teks}\n\nBuka: ${url}`, p.id);
      }
      if (p.kanal === "WHATSAPP") {
        const c = await db.kontak.findUnique({ where: { id: n.penerimaId } });
        if (c?.waOptIn) status = await kirimWa(c.nomor, `${n.judul}\n${n.teks}\n${url}`);
      }
      await db.pengirimanNotifikasi.update({ where: { id: p.id }, data: { status, dikirimPada: status === "WAITING" ? null : new Date(), cobaPada: new Date(Date.now() + 300000), kodeGalat: status === "WAITING" ? "KONFIGURASI_ATAU_LANGGANAN" : null } });
      if (status !== "WAITING") await catatAudit({ siapa: "worker", tindakan: `NOTIFIKASI_${p.kanal}_${status}`, objek: p.id });
    } catch (e) {
      const code = e instanceof Error ? e.message.slice(0, 60) : "GALAT";
      const attempts = p.percobaan + 1;
      await db.pengirimanNotifikasi.update({ where: { id: p.id }, data: { status: attempts >= 5 ? "FAILED" : "WAITING", cobaPada: new Date(Date.now() + Math.min(3600000, 30000 * 2 ** attempts)), kodeGalat: code } });
      if (attempts >= 5) await catatAudit({ siapa: "worker", tindakan: `NOTIFIKASI_${p.kanal}_FAILED`, objek: p.id });
    }
  }
}
