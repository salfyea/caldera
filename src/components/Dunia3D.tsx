"use client";

import { useEffect, useRef, useState } from "react";
import { TAMPIL_STATUS } from "@/components/PenandaStatusTandaTerima";
import type { Pose } from "@/components/Merek";
import type { StatusTandaT } from "@/lib/schema";

/**
 * Diorama 3D halaman perkenalan (Three.js). Ilustrasi alur kabar, bukan peta: letak dusun tidak sesuai
 * koordinat asli, gunung tidak pernah berubah warna, dan warna hanya menandai status tanda terima.
 */
export type Adegan = { status: StatusTandaT[]; kamera: number; pose: Pose; kirim: boolean; sorot: number[] };

const POSE: Pose[] = ["toa", "melambai", "tanda-terima", "menunggu", "waspada", "bantuan"];
const POSISI: [x: number, z: number][] = [[-6.2, -2.6], [-2.8, -3.2], [1.2, -3], [5, -2.4], [-7.4, 1], [-3.8, 0.4], [0, 0.2], [3.8, 0.8], [7.2, 1], [-5.2, 4], [-1.2, 3.8], [2.8, 4.4]];
const POSKO: [number, number] = [7, 5];
// [posisi kamera, titik pandang]
const KAMERA: [number[], number[]][] = [
  [[14, 11.5, 23], [1, 1, -1]],
  [[0, 7, 22], [0, 3.4, -6]],
  [[13.5, 8.5, 17], [3, 0.6, 2]],
  [[0, 15, 15], [0, 0, 0]],
  [[-11, 8.5, 13], [-1.5, 0.3, 0.5]],
  [[9, 9, 15], [0.8, 0.4, 3]],
  [[8.5, 6, 13], [2.8, 0.6, 4]],
  [[0, 19, 17], [0, 0, -0.5]],
];

export function Dunia3D({ adegan, nama, cadangan }: { adegan: Adegan; nama: string[]; cadangan: React.ReactNode }) {
  const wadah = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const terbaru = useRef(adegan);
  terbaru.current = adegan;
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    const el = wadah.current;
    if (!el) return;
    let batal = false;
    let bereskan = () => {};

    (async () => {
      const T = await import("three");
      await document.fonts?.ready;
      if (batal) return;
      let penampil: InstanceType<typeof T.WebGLRenderer>;
      try {
        penampil = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        setGagal(true);
        return;
      }
      const diam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      penampil.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      el.appendChild(penampil.domElement);

      const dunia = new T.Scene();
      const kamera = new T.PerspectiveCamera(36, 1, 0.1, 200);
      dunia.add(new T.HemisphereLight(0xfff4e2, 0x6b4a33, 1.7));
      const matahari = new T.DirectionalLight(0xffffff, 1.6);
      matahari.position.set(8, 14, 6);
      dunia.add(matahari);

      // Warna gradasi per titik sudut: dipakai untuk tanah, gunung, dan bangunan.
      const gradasi = (g: import("three").BufferGeometry, bawah: string, atas: string, ukur: (x: number, y: number, z: number) => number) => {
        const p = g.getAttribute("position");
        const a = new T.Color(bawah), b = new T.Color(atas), c = new T.Color();
        const w = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) {
          c.copy(a).lerp(b, T.MathUtils.clamp(ukur(p.getX(i), p.getY(i), p.getZ(i)), 0, 1));
          w.set([c.r, c.g, c.b], i * 3);
        }
        g.setAttribute("color", new T.BufferAttribute(w, 3));
        return g;
      };
      const kulit = new T.MeshLambertMaterial({ vertexColors: true });
      const kulitKasar = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
      const benda = (g: import("three").BufferGeometry, x: number, y: number, z: number, m: InstanceType<typeof T.Material> = kulit) => {
        const o = new T.Mesh(g, m);
        o.position.set(x, y, z);
        dunia.add(o);
        return o;
      };

      const tanah = new T.RingGeometry(0.01, 17, 64, 12).rotateX(-Math.PI / 2);
      benda(gradasi(tanah, "#e9d6b4", "#c9ac84", (x, _y, z) => Math.hypot(x, z) / 17), 0, 0, 0);
      const alas = new T.CylinderGeometry(17, 15.6, 1.4, 64, 1, true);
      benda(gradasi(alas, "#5a4030", "#a98660", (_x, y) => y / 1.4 + 0.5), 0, -0.7, 0);

      // Gunung: profil kerucut dengan kawah, sedikit tak beraturan. Tanpa asap, tanpa lava.
      const profil = [[9.5, 0], [6.8, 1.3], [4.6, 3], [2.9, 4.9], [1.7, 6.6], [1.1, 7.4], [0.75, 7.05], [0.01, 6.85]].map(([r, y]) => new T.Vector2(r, y));
      const gunung = new T.LatheGeometry(profil, 48);
      const pg = gunung.getAttribute("position");
      for (let i = 0; i < pg.count; i++) {
        const x = pg.getX(i), y = pg.getY(i), z = pg.getZ(i);
        const s = Math.atan2(z, x);
        const k = 1 + 0.07 * Math.sin(s * 7 + y * 1.3) + 0.04 * Math.sin(s * 13 - y * 2);
        pg.setXYZ(i, x * k, y, z * k);
      }
      gunung.computeVertexNormals();
      benda(gradasi(gunung, "#8a6649", "#3d2b1f", (_x, y) => y / 7.4), 0, 0, -10.5, kulitKasar);

      const kotak = gradasi(new T.BoxGeometry(0.62, 0.46, 0.55), "#dcc29a", "#fff6e6", (_x, y) => y / 0.46 + 0.5);
      const atap = gradasi(new T.ConeGeometry(0.56, 0.4, 4).rotateY(Math.PI / 4), "#6a4c39", "#a57a58", (_x, y) => y / 0.4 + 0.5);
      const rumah = (x: number, z: number, s = 1) => {
        const b = benda(kotak, x, 0.23 * s, z);
        const a = benda(atap, x, 0.66 * s, z);
        b.scale.setScalar(s);
        a.scale.setScalar(s);
      };
      const pohon = gradasi(new T.ConeGeometry(0.28, 0.8, 7), "#7a5a3e", "#c29c70", (_x, y) => y / 0.8 + 0.5);
      for (let i = 0; i < 90; i++) {
        const s = i * 2.39996, r = 5 + ((i * 37) % 110) / 10;
        const x = Math.cos(s) * r, z = Math.sin(s) * r;
        if (POSISI.some(([a, b]) => Math.hypot(x - a, z - b) < 1.6) || Math.hypot(x - POSKO[0], z - POSKO[1]) < 2 || Math.hypot(x, z + 10.5) < 9) continue;
        benda(pohon, x, 0.4, z).scale.setScalar(0.7 + (i % 5) / 8);
      }

      // Posko BPBD dengan tiang pengeras suara.
      rumah(POSKO[0], POSKO[1], 1.9);
      const tiang = gradasi(new T.CylinderGeometry(0.05, 0.07, 2.2, 8), "#3d2b1f", "#8a6649", (_x, y) => y / 2.2 + 0.5);
      benda(tiang, POSKO[0] - 1, 1.1, POSKO[1]);
      benda(gradasi(new T.ConeGeometry(0.28, 0.45, 16).rotateZ(Math.PI / 2), "#a57a58", "#fff3dd", (x) => x / 0.45 + 0.5), POSKO[0] - 1.2, 2.2, POSKO[1]);

      const buatCanvas = (l: number, t: number, lukis: (c: CanvasRenderingContext2D) => void) => {
        const kanvas = document.createElement("canvas");
        kanvas.width = l;
        kanvas.height = t;
        lukis(kanvas.getContext("2d")!);
        const tx = new T.CanvasTexture(kanvas);
        tx.colorSpace = T.SRGBColorSpace;
        return tx;
      };
      const HEX: Record<StatusTandaT, [string, string]> = { BELUM_DIKIRIM: ["#cfc8bd", "#a8a096"], DITERIMA: ["#e9c99d", "#c8955f"], DIUMUMKAN: ["#6a4c39", "#3d2b1f"], DIAM: ["#a83a72", "#752052"] };
      const simpanLabel = new Map<string, InstanceType<typeof T.CanvasTexture>>();
      const label = (i: number, s: StatusTandaT) => {
        const kunci = `${i}|${s}`;
        let tx = simpanLabel.get(kunci);
        if (!tx) {
          tx = buatCanvas(320, 88, (c) => {
            const g = c.createLinearGradient(0, 0, 320, 88);
            g.addColorStop(0, HEX[s][0]);
            g.addColorStop(1, HEX[s][1]);
            c.fillStyle = g;
            c.beginPath();
            c.roundRect(4, 4, 312, 80, 40);
            c.fill();
            c.strokeStyle = "rgba(255,253,249,.95)";
            c.lineWidth = 5;
            c.stroke();
            c.fillStyle = TAMPIL_STATUS[s].warna;
            c.textAlign = "center";
            c.textBaseline = "middle";
            let px = 36;
            const teks = `${TAMPIL_STATUS[s].ikon} ${nama[i]}`;
            do c.font = `800 ${px--}px "Plus Jakarta Sans", sans-serif`; while (c.measureText(teks).width > 276 && px > 18);
            c.fillText(teks, 160, 46);
          });
          simpanLabel.set(kunci, tx);
        }
        return tx;
      };

      const cakram = new T.CircleGeometry(1.15, 40).rotateX(-Math.PI / 2);
      const sinar = new T.CylinderGeometry(0.09, 0.2, 1.5, 12, 1, true);
      const bulat = new T.SphereGeometry(0.09, 12, 10);
      const titikDusun = POSISI.map(([x, z], i) => {
        rumah(x - 0.5, z - 0.15);
        rumah(x + 0.45, z + 0.15, 0.85);
        rumah(x + 0.05, z - 0.65, 0.75);
        const warna = new T.MeshBasicMaterial({ color: "#939ba7", transparent: true, opacity: 0.45, depthWrite: false });
        const lantai = benda(cakram, x, 0.02, z, warna);
        const batang = benda(sinar, x, 1.2, z, new T.MeshBasicMaterial({ color: "#939ba7", transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false }));
        const pil = new T.Sprite(new T.SpriteMaterial({ map: label(i, "BELUM_DIKIRIM"), depthTest: false, transparent: true }));
        pil.position.set(x, 2.35, z);
        pil.renderOrder = 2;
        dunia.add(pil);
        const lengkung = new T.QuadraticBezierCurve3(new T.Vector3(POSKO[0] - 1, 2.2, POSKO[1]), new T.Vector3((x + POSKO[0]) / 2, 5, (z + POSKO[1]) / 2), new T.Vector3(x, 1.6, z));
        const jalur = new T.Line(new T.BufferGeometry().setFromPoints(lengkung.getPoints(40)), new T.LineBasicMaterial({ color: "#8a6649", transparent: true, opacity: 0 }));
        const peluru = new T.Mesh(bulat, new T.MeshBasicMaterial({ color: "#fff3dd" }));
        peluru.visible = false;
        dunia.add(jalur, peluru);
        return { lantai, warna, batang, pil, jalur, peluru, lengkung, status: "BELUM_DIKIRIM" as StatusTandaT, pantul: 0 };
      });

      const cincin = [0, 1, 2].map((i) => {
        const m = new T.MeshBasicMaterial({ color: "#8a6649", transparent: true, side: T.DoubleSide, depthWrite: false });
        const o = benda(new T.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), POSKO[0], 0.05, POSKO[1], m);
        o.userData.geser = i / 3;
        return o;
      });

      // Kenti berdiri di depan posko; posenya ganti mengikuti cerita.
      const kentiTx = new Map<Pose, InstanceType<typeof T.CanvasTexture>>();
      POSE.forEach((p) => {
        const gambar = new Image();
        gambar.onload = () => kentiTx.set(p, buatCanvas(384, 384, (c) => c.drawImage(gambar, 0, 0, 384, 384)));
        gambar.src = `/kenti/${p}.svg`;
      });
      // Tanda kembali: saat dusun menjawab, butir berwarna status terbang balik ke posko.
      const balik: { i: number; t: number; o: InstanceType<typeof T.Mesh> }[] = [];
      const butirBalik = new T.SphereGeometry(0.13, 14, 12);
      let denyutPosko = 0, lompatKenti = 0;
      // Ping saat dusun diklik.
      const ping = benda(new T.RingGeometry(0.95, 1.08, 48).rotateX(-Math.PI / 2), 0, 0.06, 0, new T.MeshBasicMaterial({ color: "#fff6e6", transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      let pingT = 1;
      // Kursor: paralaks kecil, sorot dusun, klik untuk mendekat.
      const kursor = new T.Vector2(), sinarPilih = new T.Raycaster();
      let adaKursor = false, sorotKursor = -1, fokus = -1, fokusSampai = 0, kameraLalu = -1;
      const halus2 = matchMedia("(pointer: fine)").matches;
      const kenaDusun = () => {
        if (!adaKursor) return -1;
        sinarPilih.setFromCamera(kursor, kamera);
        const kena = sinarPilih.intersectObjects(titikDusun.flatMap((t) => [t.pil, t.lantai]), false)[0];
        return kena ? titikDusun.findIndex((t) => t.pil === kena.object || t.lantai === kena.object) : -1;
      };
      const gerakKursor = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        kursor.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        adaKursor = true;
      };
      const keluarKursor = () => { adaKursor = false; };
      const klik = () => {
        const i = kenaDusun();
        if (i < 0) return;
        fokus = fokus === i ? -1 : i;
        fokusSampai = waktu + 6;
        ping.position.set(POSISI[i][0], 0.06, POSISI[i][1]);
        pingT = 0;
      };
      el.addEventListener("pointermove", gerakKursor);
      el.addEventListener("pointerleave", keluarKursor);
      el.addEventListener("click", klik);

      const kenti = new T.Sprite(new T.SpriteMaterial({ transparent: true, opacity: 0 }));
      kenti.position.set(POSKO[0] + 0.1, 2.5, POSKO[1]);
      kenti.scale.set(1.9, 1.9, 1);
      dunia.add(kenti);

      // Kamera masuk perlahan dari jauh saat halaman terbuka.
      const posKini = new T.Vector3(...(KAMERA[0][0] as [number, number, number])).multiplyScalar(diam ? 1 : 1.7);
      const lihatKini = new T.Vector3(...(KAMERA[0][1] as [number, number, number]));
      const posTuju = new T.Vector3(), lihatTuju = new T.Vector3();
      let lebar = 0, tinggi = 0, sempit = false;
      const ukur = () => {
        lebar = el.clientWidth || 1;
        tinggi = el.clientHeight || 1;
        sempit = lebar <= 860;
        penampil.setSize(lebar, tinggi);
        kamera.aspect = lebar / tinggi;
        // Geser pusat pandang supaya diorama tidak tertutup kartu teks (kiri di laptop, bawah di HP).
        const mendatar = sempit && kamera.aspect >= 1.5;
        const geserX = !sempit ? -0.19 : mendatar ? -0.23 : 0;
        const geserY = !sempit ? 0 : mendatar ? -0.06 : 0.1;
        kamera.setViewOffset(lebar, tinggi, lebar * geserX, tinggi * geserY, lebar, tinggi);
        kamera.updateProjectionMatrix();
      };
      ukur();
      const amatUkuran = new ResizeObserver(ukur);
      amatUkuran.observe(el);

      let terlihat = true, bingkai = 0, lalu = performance.now(), waktu = 0;
      const gambar = (sekarang: number) => {
        const dt = Math.min((sekarang - lalu) / 1000, 0.05);
        lalu = sekarang;
        waktu += dt;
        const a = terbaru.current;
        const halus = diam ? 1 : 1 - Math.exp(-dt * 3);

        if (a.kamera !== kameraLalu) { kameraLalu = a.kamera; fokus = -1; }
        if (fokus >= 0 && waktu > fokusSampai) fokus = -1;
        const [p, l] = KAMERA[a.kamera] ?? KAMERA[0];
        if (fokus >= 0) {
          const [fx, fz] = POSISI[fokus];
          lihatTuju.set(fx, 1.2, fz);
          posTuju.set(fx + 4.5, 5.5, fz + 8);
        } else {
          lihatTuju.set(l[0], l[1], l[2]);
          const jarakHP = a.kamera < 2 ? Math.min(1.9, 0.95 / kamera.aspect) : Math.min(2.6, 1.16 / kamera.aspect);
          posTuju.set(p[0], p[1], p[2]).sub(lihatTuju).multiplyScalar(sempit ? Math.max(1, jarakHP) : 1).add(lihatTuju);
        }
        if (!diam && a.kamera === 0 && fokus < 0) posTuju.x += Math.sin(waktu * 0.25) * 2.5;
        if (!diam && halus2 && adaKursor) { posTuju.x += kursor.x * 1.4; posTuju.y += kursor.y * 0.7; }
        posKini.lerp(posTuju, halus);
        lihatKini.lerp(lihatTuju, halus);
        kamera.position.copy(posKini);
        kamera.lookAt(lihatKini);

        titikDusun.forEach((t, i) => {
          const s = a.status[i];
          if (s !== t.status) {
            if (!diam && t.status === "BELUM_DIKIRIM" && (s === "DITERIMA" || s === "DIUMUMKAN")) {
              const o = new T.Mesh(butirBalik, new T.MeshBasicMaterial({ color: HEX[s][0] }));
              dunia.add(o);
              balik.push({ i, t: 0, o });
            }
            t.status = s;
            t.pantul = 1;
            t.pil.material.map = label(i, s);
            const c = HEX[s][1];
            t.warna.color.set(c);
            (t.batang.material as InstanceType<typeof T.MeshBasicMaterial>).color.set(c);
          }
          t.pantul = Math.max(0, t.pantul - dt * 2);
          const sorot = a.sorot.includes(i) || i === sorotKursor || i === fokus;
          const dasar = (sempit ? 2.3 : 2) * (sorot ? 1.3 : 1) * (1 + t.pantul * 0.35);
          t.pil.scale.set(dasar, dasar * 0.275, 1);
          t.pil.position.y = 2.35 + (diam ? 0 : Math.sin(waktu * 1.6 + i) * 0.07) + (sorot ? 0.35 : 0);
          t.lantai.scale.setScalar(1 + (sorot && !diam ? 0.18 * (1 + Math.sin(waktu * 5)) : 0));
          (t.jalur.material as InstanceType<typeof T.LineBasicMaterial>).opacity = a.kirim ? 0.35 : 0;
          t.peluru.visible = a.kirim && !diam;
          if (t.peluru.visible) t.lengkung.getPoint((waktu * 0.45 + i / 12) % 1, t.peluru.position);
        });

        sorotKursor = halus2 ? kenaDusun() : -1;
        el.style.cursor = sorotKursor >= 0 ? "pointer" : "";
        const tp = tip.current;
        if (tp) {
          const i = sorotKursor >= 0 ? sorotKursor : fokus;
          if (i >= 0) {
            const v = titikDusun[i].pil.position.clone().setY(titikDusun[i].pil.position.y + 0.5).project(kamera);
            tp.style.opacity = "1";
            tp.style.transform = `translate(${((v.x + 1) / 2) * lebar}px, ${((1 - v.y) / 2) * tinggi}px) translate(-50%, -100%)`;
            const teks = `${nama[i]} · ${TAMPIL_STATUS[titikDusun[i].status].label}`;
            if (tp.textContent !== teks) tp.textContent = teks;
          } else tp.style.opacity = "0";
        }

        for (let k = balik.length - 1; k >= 0; k--) {
          const b = balik[k];
          b.t += dt / 1.3;
          if (b.t >= 1) {
            dunia.remove(b.o);
            (b.o.material as InstanceType<typeof T.Material>).dispose();
            balik.splice(k, 1);
            denyutPosko = 1;
            lompatKenti = 1;
            continue;
          }
          titikDusun[b.i].lengkung.getPoint(1 - (1 - (1 - b.t) ** 2), b.o.position);
        }
        denyutPosko = Math.max(0, denyutPosko - dt * 1.6);
        lompatKenti = Math.max(0, lompatKenti - dt * 2.5);
        pingT = Math.min(1, pingT + dt * 0.9);
        ping.scale.setScalar(1 + pingT * 2.6);
        (ping.material as InstanceType<typeof T.MeshBasicMaterial>).opacity = pingT < 1 ? 0.8 * (1 - pingT) : 0;

        cincin.forEach((o) => {
          const f = diam ? o.userData.geser : (waktu * 0.45 + o.userData.geser) % 1;
          o.scale.setScalar(1 + f * 3.5);
          (o.material as InstanceType<typeof T.MeshBasicMaterial>).opacity = (a.kirim ? 0.55 * (1 - f) : 0) + denyutPosko * 0.6 * (1 - f);
        });

        const tx = kentiTx.get(a.pose);
        if (tx && kenti.material.map !== tx) {
          kenti.material.map = tx;
          kenti.material.opacity = 1;
          kenti.material.needsUpdate = true;
        }
        if (!diam) kenti.position.y = 2.5 + Math.abs(Math.sin(waktu * 2)) * 0.12 + Math.sin(lompatKenti * Math.PI) * 0.6;

        penampil.render(dunia, kamera);
        bingkai = terlihat && !document.hidden ? requestAnimationFrame(gambar) : 0;
      };
      const jalan = () => {
        if (!bingkai && terlihat && !document.hidden) {
          lalu = performance.now();
          bingkai = requestAnimationFrame(gambar);
        }
      };
      const amatTampak = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; jalan(); });
      amatTampak.observe(el);
      document.addEventListener("visibilitychange", jalan);
      jalan();

      bereskan = () => {
        cancelAnimationFrame(bingkai);
        amatUkuran.disconnect();
        amatTampak.disconnect();
        el.removeEventListener("pointermove", gerakKursor);
        el.removeEventListener("pointerleave", keluarKursor);
        el.removeEventListener("click", klik);
        document.removeEventListener("visibilitychange", jalan);
        dunia.traverse((o) => {
          const m = o as InstanceType<typeof T.Mesh>;
          m.geometry?.dispose();
          ([] as InstanceType<typeof T.Material>[]).concat(m.material ?? []).forEach((x) => x.dispose());
        });
        simpanLabel.forEach((t) => t.dispose());
        kentiTx.forEach((t) => t.dispose());
        penampil.dispose();
        penampil.domElement.remove();
      };
    })().catch(() => setGagal(true));

    return () => { batal = true; bereskan(); };
  }, [nama]);

  return (
    <div ref={wadah} className="b-kanvas" aria-hidden="true">
      <div ref={tip} className="b-tip" />
      {gagal && <div className="b-cadangan">{cadangan}</div>}
    </div>
  );
}
