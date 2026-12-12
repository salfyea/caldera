import { NextResponse, type NextRequest } from "next/server";
import { bacaSesi, NAMA_COOKIE } from "@/lib/auth/sesi";

// SYS-01: halaman dasbor tidak bisa dibuka tanpa login dan peran yang sesuai.
const ATURAN: [string, string[]][] = [
  ["/admin", ["R1"]],
  ["/bpbd", ["R1", "R2"]],
  ["/desa", ["R1", "R3"]],
  ["/relawan", ["R1", "R2", "R3", "R6"]],
  ["/notifikasi", ["R1", "R2", "R3", "R6"]],
];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const aturan = ATURAN.find(([p]) => path === p || path.startsWith(p + "/"));
  if (!aturan) return NextResponse.next();
  const s = await bacaSesi(req.cookies.get(NAMA_COOKIE)?.value);
  if (!s) return NextResponse.redirect(new URL(`/login?lanjut=${encodeURIComponent(path)}`, req.url));
  if (!aturan[1].includes(s.peran)) return NextResponse.redirect(new URL("/login?dilarang=1", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/bpbd/:path*", "/desa/:path*", "/relawan/:path*", "/notifikasi/:path*"] };
