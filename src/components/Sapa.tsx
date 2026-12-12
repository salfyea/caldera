import { Kenti, type Pose } from "./Merek";

/** Kenti dengan balon kata. Dipakai untuk sapaan, keadaan kosong, dan petunjuk; tidak pernah untuk status gunung. */
export function Sapa({ pose, ukuran = 72, tengah = false, children }: { pose: Pose; ukuran?: number; tengah?: boolean; children: React.ReactNode }) {
  return (
    <div className={`sapa${tengah ? " tengah-sapa" : ""}`}>
      <Kenti pose={pose} ukuran={ukuran} />
      <div>{children}</div>
    </div>
  );
}
