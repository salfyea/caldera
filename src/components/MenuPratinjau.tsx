"use client";

import { useEffect, useState } from "react";
import { Ikon, type NamaIkon } from "@/components/Ikon";
import { aplikasi } from "@/lib/aplikasi";

const MENU: [tab: string, label: string, ikon: NamaIkon][] = [
  ["kabar", "Kabar", "lonceng"],
  ["evakuasi", "Evakuasi", "pin"],
  ["tolong", "Tolong", "orang"],
  ["radar", "Radar", "radar"],
];

/** true bila halaman dibuka dengan ?app=1 di peramban biasa (meninjau tampilan APK di laptop). */
export function usePratinjau() {
  const [aktif, setAktif] = useState(false);
  useEffect(() => {
    if (aplikasi() || new URLSearchParams(window.location.search).get("app") !== "1") return;
    Object.assign(document.documentElement.dataset, { app: "1", tab: "kabar", pratinjau: "1" });
    setAktif(true);
  }, []);
  return aktif;
}

export function MenuPratinjau() {
  const [tab, setTab] = useState("kabar");
  return (
    <nav className="menu-app" aria-label="Menu aplikasi">
      {MENU.map(([k, label, ikon]) => (
        <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => { setTab(k); document.documentElement.dataset.tab = k; window.scrollTo(0, 0); }}>
          <Ikon nama={ikon} ukuran={22} />{label}
        </button>
      ))}
    </nav>
  );
}
