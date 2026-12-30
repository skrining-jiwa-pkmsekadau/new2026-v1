export function namaRingkas(value) {
  const nama = String(value ?? "").trim();
  if (!nama) return "Tanpa nama";
  return nama.split(/\s+/).slice(0, 2).map(kata => kata[0] + "•••").join(" ");
}

export function nomorRingkas(value) {
  const angka = String(value ?? "").replace(/\D/g, "");
  if (!angka) return "—";
  return angka.length > 6 ? "••••" + angka.slice(-4) : "••••";
}
