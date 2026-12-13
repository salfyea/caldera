/** "+62 812-3456-7890" -> "081234567890"; null bila bukan nomor HP Indonesia yang wajar. */
export function rapikanNomor(masukan: string): string | null {
  const n = masukan.replace(/[\s().-]/g, "").replace(/^\+?62/, "0");
  return /^08\d{7,12}$/.test(n) ? n : null;
}
