import { dalamPeriode, terakhirPerOrang } from "./ringkasanDashboard";
import { hitungStatistikSkrining } from "./statistik";
import { instrLabelText } from "./badgeHelpers";

export const batasKelompokKecil = 5;
export const risiko = [
  { key: "risikoTinggi", label: "Tinggi", warna: "bg-red-500", teks: "text-red-700" },
  { key: "risikoSedang", label: "Sedang", warna: "bg-amber-500", teks: "text-amber-800" },
  { key: "risikoRendah", label: "Rendah", warna: "bg-emerald-500", teks: "text-emerald-800" },
];

export function dataGrafik(data, filter) {
  const periode = dalamPeriode(data, filter.dari, filter.sampai);
  const cocok = d => ["kecamatan", "desa", "nama_sekolah", "jenis_kelamin", "instrumen"]
    .every(key => !filter[key] || d[key] === filter[key]);
  return {
    pemeriksaan: periode.filter(cocok),
    pasien: terakhirPerOrang(periode).filter(cocok),
  };
}

const rentangUsia = [
  [5, "0–5 tahun"], [11, "6–11 tahun"], [17, "12–17 tahun"], [25, "18–25 tahun"],
  [45, "26–45 tahun"], [65, "46–65 tahun"], [999, "Di atas 65 tahun"],
];
function kelompokUsia(d) {
  const usia = parseInt(d.usia, 10);
  return usia >= 0 ? rentangUsia.findIndex(([max]) => usia <= max) : -1;
}

const label = {
  jenis_kelamin: d => ({ L: "Laki-laki", P: "Perempuan" })[d.jenis_kelamin],
  kecamatan: d => d.kecamatan?.trim(),
  desa: d => d.desa?.trim(),
  nama_sekolah: d => d.nama_sekolah?.trim(),
  instrumen: d => instrLabelText(d.instrumen),
};

export function urutPrioritas(a,b) {
  return b.risikoTinggi - a.risikoTinggi || b.risikoSedang - a.risikoSedang
    || b.total - a.total || a.nama.localeCompare(b.nama, "id");
}

export function kelompokRisiko(data, jenis) {
  const grup = new Map();
  for (const d of data) {
    const kunci = jenis === "usia" ? kelompokUsia(d) : label[jenis](d) || "Tidak tercatat";
    if (!grup.has(kunci)) grup.set(kunci, []);
    grup.get(kunci).push(d);
  }
  const hasil = [...grup].map(([kunci, items]) => ({
    nama: jenis === "usia" ? rentangUsia[kunci]?.[1] || "Tidak tercatat" : kunci,
    urutan: kunci === -1 ? rentangUsia.length : kunci,
    total: items.length,
    ...hitungStatistikSkrining(items),
    desa: jenis === "kecamatan" ? kelompokRisiko(items, "desa") : [],
  }));
  return hasil.sort(jenis === "usia" ? (a,b) => a.urutan - b.urutan : urutPrioritas);
}

// Sertakan bulan kosong di antara bulan pertama dan terakhir yang tercatat.
export function trenBulanan(data) {
  const jumlah = new Map();
  for (const d of data) {
    const tanggal = String(d.tanggal_skrining || "");
    const match = /^(\d{4})-(0[1-9]|1[0-2])-\d{2}/.exec(tanggal);
    if (!match) continue;
    const bulan = Number(match[1]) * 12 + Number(match[2]) - 1;
    jumlah.set(bulan, (jumlah.get(bulan) || 0) + 1);
  }
  if (!jumlah.size) return [];
  const awal = Math.min(...jumlah.keys());
  const akhir = Math.max(...jumlah.keys());
  const format = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" });
  const hasil = [];
  for (let i = awal; i <= akhir; i++) {
    hasil.push({ bulan: format.format(new Date(Math.floor(i/12), i%12, 1)), jumlah: jumlah.get(i) || 0 });
  }
  return hasil;
}
