"use client";

import { Toaster } from "sileo";
import "sileo/styles.css";

/** Wadah notifikasi Sileo. Atas tengah supaya tidak menutupi tombol utama yang menempel di bawah layar HP. */
export function Pemberitahu() {
  return <Toaster position="top-center" offset={{ top: 16 }} options={{ fill: "#2b1e15", roundness: 18, styles: { title: "sileo-judul", description: "sileo-isi" } }} />;
}
