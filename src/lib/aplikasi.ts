/** Jembatan ke APK warga. undefined di peramban biasa. */
export type Aplikasi = { kabar(id: string): void; terjebak(): void; gantiDusun(): void };
export const aplikasi = () => (typeof window === "undefined" ? undefined : (window as unknown as { CalderaApp?: Aplikasi }).CalderaApp);
