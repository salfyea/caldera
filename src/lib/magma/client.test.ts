import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { db } from "../db";
import { resetData } from "../../test/data";
import { _pakaiFetch, getToken, login, LoginDihentikan, magmaFetch, TerlaluSering } from "./client";

describe("klien MAGMA dengan respons fiktif", () => {
  beforeEach(async () => {
    await resetData();
    process.env.MAGMA_BASE_URL = "https://magma.example.test";
    process.env.MAGMA_APP_ID = "id-fiktif";
    process.env.MAGMA_SECRET_KEY = "rahasia-fiktif";
  });
  afterEach(() => _pakaiFetch(fetch));

  it("token terenkripsi dipakai ulang tanpa login setelah restart logis", async () => {
    const panggil = vi.fn(async () => Response.json({ token: "token-fiktif" }));
    _pakaiFetch(panggil as typeof fetch);
    expect(await getToken()).toBe("token-fiktif");
    expect(await getToken()).toBe("token-fiktif");
    expect(panggil).toHaveBeenCalledTimes(1);
    expect((await db.tokenMagma.findUniqueOrThrow({ where: { id: 1 } })).tokenEnc).not.toContain("token-fiktif");
  });

  it("401 memicu satu login ulang bila jendela login sudah lewat", async () => {
    _pakaiFetch(vi.fn(async () => Response.json({ token: "lama" })) as typeof fetch);
    await getToken();
    await db.tokenMagma.update({ where: { id: 1 }, data: { loginBerikutnya: new Date(Date.now() - 1000) } });
    const panggil = vi.fn(async (url: string | URL | Request) => {
      if (String(url).includes("/api/login/")) return Response.json({ token: "baru" });
      return panggil.mock.calls.filter((x) => !String(x[0]).includes("/api/login/")).length === 1
        ? new Response(null, { status: 401 }) : Response.json({ ok: true });
    });
    _pakaiFetch(panggil as typeof fetch);
    expect(await magmaFetch("/api/v2/volcano/list/status-date")).toEqual({ ok: true });
    expect(panggil.mock.calls.filter((x) => String(x[0]).includes("/api/login/"))).toHaveLength(1);
  });

  it("429 menyimpan waktu tunggu dan tiga login gagal menghentikan percobaan", async () => {
    const panggil = vi.fn(async () => new Response(null, { status: 429, headers: { "Retry-After": "120" } }));
    _pakaiFetch(panggil as typeof fetch);
    await expect(login()).rejects.toBeInstanceOf(TerlaluSering);
    await expect(login()).rejects.toThrow("menunggu");
    expect(panggil).toHaveBeenCalledTimes(1);
    await db.tokenMagma.update({ where: { id: 1 }, data: { loginBerikutnya: new Date(Date.now() - 1000) } });
    _pakaiFetch(vi.fn(async () => new Response(null, { status: 403 })) as typeof fetch);
    for (let i = 0; i < 3; i++) await expect(login()).rejects.toThrow("Login MAGMA gagal");
    await expect(login()).rejects.toBeInstanceOf(LoginDihentikan);
  });
});
