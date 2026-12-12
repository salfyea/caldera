import "server-only";

export const PERAN_DEMO = ["R2", "R3", "R6", "R1", "R4"] as const;

/** Akun sintetis dari prisma/seed.ts. Akun lain tidak pernah bisa dibuka lewat masuk demo. */
export const AKUN_DEMO: Record<string, string> = {
  R1: "admin@contoh.id",
  R2: "rina.bpbd@contoh.id",
  R3: "anwar.desa@contoh.id",
  R6: "siti.relawan@contoh.id",
};

export const DUSUN_DEMO = "DSN01";

/**
 * Masuk tanpa sandi, HANYA untuk demo: mati kecuali LOGIN_DEMO=1, dan selalu mati bila
 * ada kanal yang mengirim pesan nyata (SMS, email, WhatsApp).
 */
export function loginDemoAktif(): boolean {
  const simulasi = (v: string | undefined) => !v || v === "simulasi";
  return process.env.LOGIN_DEMO === "1" && simulasi(process.env.SMS_MODE) && simulasi(process.env.EMAIL_DRIVER) && simulasi(process.env.WA_DRIVER);
}
