import { Dasbor } from "@/components/Dasbor";
import { KotakNotifikasi } from "@/components/KotakNotifikasi";
export default function Page() { return <Dasbor judul="Notifikasi saya"><KotakNotifikasi endpoint="/api/notifikasi" pushEndpoint="/api/push/subscribe" /></Dasbor>; }
