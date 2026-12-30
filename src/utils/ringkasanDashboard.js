import { keTanggalLokal } from "./helpers";

export function rentangPeriode(pilihan, hari = new Date()) {
  const awal = new Date(hari);
  if (pilihan === "minggu") awal.setDate(hari.getDate() - (hari.getDay() + 6) % 7);
  else if (pilihan === "bulan") awal.setDate(1);
  else if (pilihan === "tahun") awal.setMonth(0, 1);
  else return { dari: "", sampai: "" };
  return { dari: keTanggalLokal(awal), sampai: keTanggalLokal(hari) };
}

export function dalamPeriode(data, dari, sampai) {
  if (!dari && !sampai) return data;
  return data.filter(d => {
    const tanggal = String(d.tanggal_skrining || "").slice(0, 10);
    return (!dari || tanggal >= dari) && (!sampai || tanggal <= sampai);
  });
}

// Pertahankan urutan awal untuk dua hasil pada tanggal yang sama.
export function terakhirPerOrang(data) {
  const hasil = new Map();
  for (const d of data) {
    const nik = String(d.nik ?? "").trim();
    const kunci = nik ? "nik:" + nik : "baris:" + d.id;
    const lama = hasil.get(kunci);
    if (!lama || String(d.tanggal_skrining || "").slice(0, 10) > String(lama.tanggal_skrining || "").slice(0, 10)) {
      hasil.set(kunci, d);
    }
  }
  return [...hasil.values()];
}

const angka = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
export function persen(jumlah, total) {
  const nilai = total ? jumlah / total * 100 : 0;
  if (nilai > 0 && nilai < 0.05) return "<0,1%";
  return angka.format(nilai) + "%";
}

export const namaRisiko = {
  "High Risk": "Risiko tinggi",
  "Moderate Risk": "Risiko sedang",
  "Low Risk": "Risiko rendah",
};
