import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../../app/api/auth/demo/route";
import { db } from "../db";
import { resetData } from "../../test/data";
import { bacaSesi, NAMA_COOKIE } from "./sesi";
import { validasiToken } from "./undangan";

const minta = (peran: string) => POST(new NextRequest("http://localhost/api/auth/demo", { method: "POST", body: JSON.stringify({ peran }) }));

describe("masuk demo", () => {
  beforeEach(async () => {
    await resetData();
    await db.akun.create({ data: { email: "rina.bpbd@contoh.id", peran: "R2", nama: "Rina", hashSandi: "x" } });
    vi.stubEnv("SESSION_SECRET", "s".repeat(40));
    vi.stubEnv("LOGIN_DEMO", "1");
    for (const k of ["SMS_MODE", "EMAIL_DRIVER", "WA_DRIVER"]) vi.stubEnv(k, "simulasi");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("memberi sesi sesuai peran", async () => {
    const res = await minta("R2");
    expect(res.status).toBe(200);
    const s = await bacaSesi((res as import("next/server").NextResponse).cookies.get(NAMA_COOKIE)?.value);
    expect(s?.peran).toBe("R2");
  });

  it("kepala dusun mendapat tautan undangan yang sah, tanpa sesi dasbor", async () => {
    const res = await minta("R4");
    const { tujuan } = await res.json();
    expect((await validasiToken(tujuan.replace("/k/", "")))?.peran).toBe("R4");
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it.each([["LOGIN_DEMO", ""], ["SMS_MODE", "gateway"], ["EMAIL_DRIVER", "smtp"], ["WA_DRIVER", "meta"]])("mati bila %s=%s", async (k, v) => {
    vi.stubEnv(k, v);
    expect((await minta("R2")).status).toBe(404);
  });

  it("peran lain ditolak", async () => {
    expect((await minta("R8")).status).toBe(400);
  });
});
