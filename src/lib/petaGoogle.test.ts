import { afterEach, describe, expect, it, vi } from "vitest";
import { sesiGoogle } from "./petaGoogle";

afterEach(() => vi.unstubAllGlobals());

describe("peta Google (fetch tiruan, kunci fiktif)", () => {
  it("meminta sesi sekali per jenis", async () => {
    const tiruan = vi.fn(async () => new Response(JSON.stringify({ session: "sesi-contoh" })));
    vi.stubGlobal("fetch", tiruan);
    expect(await sesiGoogle("kunci-contoh", "roadmap")).toBe("sesi-contoh");
    expect(await sesiGoogle("kunci-contoh", "roadmap")).toBe("sesi-contoh");
    expect(tiruan).toHaveBeenCalledTimes(1);
  });
  it("mengembalikan null bila kunci ditolak", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 403 })));
    expect(await sesiGoogle("kunci-salah", "satellite")).toBeNull();
  });
});
