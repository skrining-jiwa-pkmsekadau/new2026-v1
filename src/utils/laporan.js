import { dalamPeriode, terakhirPerOrang } from "./ringkasanDashboard";
import { instrLabelText, hasilPanduanExport } from "./badgeHelpers";
import { hitungStatistikSkrining } from "./statistik";
import { formatTanggalID, escHtml } from "./helpers";

export const jenisLaporan = {
  rekap: "Rekapitulasi",
  individu: "Data individu",
  sekolah: "Per sekolah atau kampus",
  wilayah: "Per wilayah",
  instrumen: "Per instrumen",
};
export const instrumen = ["MMYS_ANAK", "MMYS_REMAJA", "PHQ4", "EPDS"];

function ringkas(data) {
  const s = hitungStatistikSkrining(data);
  return { Total: data.length, Tinggi: s.risikoTinggi, Sedang: s.risikoSedang, Rendah: s.risikoRendah };
}

export function susunLaporan(data, opsi) {
  const { jenis, dari, sampai, sekolah, kecamatan, kuesioner, pasien } = opsi;
  const periode = dalamPeriode(data, dari, sampai);
  const cocok = d => (!d.instrumen || kuesioner.includes(d.instrumen))
    && (!sekolah || d.nama_sekolah === sekolah)
    && (!kecamatan || d.kecamatan === kecamatan);
  const semua = periode.filter(cocok);
  // Sama seperti Data Skrining, tentukan hasil terbaru sebelum filter lain.
  const terakhir = terakhirPerOrang(periode).filter(cocok);
  const sumber = pasien ? terakhir : semua;
  const unit = pasien ? "Pasien" : "Pemeriksaan";
  const ringkasan = [
    { Dasar: "Pasien", ...ringkas(terakhir) },
    { Dasar: "Pemeriksaan", ...ringkas(semua) },
  ];
  const kelompok = new Map();
  if (jenis !== "individu") {
    for (const d of sumber) {
      const nama = jenis === "rekap" ? String(d.tanggal_skrining || "").slice(0, 7)
        : jenis === "sekolah" ? d.nama_sekolah
        : jenis === "wilayah" ? d.kecamatan : instrLabelText(d.instrumen);
      const kunci = nama || "Tidak tercatat";
      if (!kelompok.has(kunci)) kelompok.set(kunci, []);
      kelompok.get(kunci).push(d);
    }
  }
  const kolom = jenis === "rekap" ? "Bulan" : jenis === "sekolah" ? "Sekolah/Kampus" : jenis === "wilayah" ? "Kecamatan" : "Instrumen";
  const baris = [...kelompok].sort(([a], [b]) => a.localeCompare(b, "id"))
    .map(([nama, daftar]) => ({
      [kolom]: jenis === "rekap" && /^\d{4}-\d{2}$/.test(nama) ? formatTanggalID(nama + "-01").slice(2) : nama,
      ...ringkas(daftar),
    }));
  const tanggal = dari && sampai ? formatTanggalID(dari) + " – " + formatTanggalID(sampai)
    : dari ? "Sejak " + formatTanggalID(dari) : sampai ? "Sampai " + formatTanggalID(sampai) : "Semua periode";
  const filter = [kuesioner.map(instrLabelText).join(", "), kecamatan, sekolah].filter(Boolean).join(" · ");
  const judul = jenisLaporan[jenis] + " · Per " + unit.toLowerCase();
  const rentang = dari || sampai ? (dari || "awal") + "_" + (sampai || "akhir") : "semua-periode";
  const namaFile = ["PIJAR", jenis, unit, rentang].join("_");
  return { jenis, sumber, ringkasan, baris, tanggal, filter, judul, namaFile };
}

// Tanpa identitas, hanya sertakan kolom yang diperbolehkan. Hindari isian bebas.
export function barisIndividu(d, i, identitas = false, pdf = false) {
  const dasar = { No: i + 1, "Tanggal Skrining": d.tanggal_skrining || "-" };
  const hasil = hasilPanduanExport(d);
  const skor = {
    Instrumen: instrLabelText(d.instrumen) || "-",
    "Skor Total": d.skor_total ?? "-",
    "Tingkat Risiko": hasil?.risk_level || d.tingkat_risiko || "-",
  };
  if (!identitas) return { ...dasar, ...skor };
  const rekomendasi = hasil?.rekomendasi_list || d.rekomendasi;
  return {
    ...dasar,
    "Nama Lengkap": d.nama_lengkap || "-",
    NIK: d.nik || "-",
    Usia: d.usia ?? "-",
    "Jenis Kelamin": d.jenis_kelamin === "L" ? "Laki-laki" : d.jenis_kelamin === "P" ? "Perempuan" : "-",
    "Sekolah/Kampus": d.nama_sekolah || "-",
    ...(!pdf && {
      "No HP": d.nomor_hp || "-",
      Alamat: d.alamat || "-",
      Kecamatan: d.kecamatan || "-",
      Desa: d.desa || "-",
      "Tempat Skrining": d.tempat_skrining || "-",
    }),
    Instrumen: skor.Instrumen,
    "Skor Total": skor["Skor Total"],
    "Skrining Ke": d.skrining_ke || 1,
    "Total Riwayat NIK": d.jumlah_riwayat || 1,
    "Tingkat Risiko": skor["Tingkat Risiko"],
    "Kesimpulan Klinis": hasil?.kesimpulan_klinis || d.kesimpulan_klinis || "-",
    Rekomendasi: Array.isArray(rekomendasi) ? rekomendasi.join("; ") : rekomendasi || "-",
  };
}

export function isiEkspor(laporan, identitas = false, pdf = false) {
  const pribadi = laporan.jenis === "individu" && identitas;
  const rows = laporan.jenis === "individu"
    ? laporan.sumber.map((d,i) => barisIndividu(d,i,pribadi,pdf)) : laporan.baris;
  const info = ["UPTD Puskesmas Sekadau", laporan.judul, laporan.tanggal, laporan.filter,
    pribadi ? "Rahasia — memuat identitas pasien" : "Tanpa identitas langsung",
    "Pasien dihitung dari hasil terakhir dalam periode, lalu disaring sesuai pilihan."];
  const file = laporan.namaFile + (pribadi ? "_rahasia" : "");
  return { rows, info, file, ringkasan: laporan.ringkasan };
}

export function htmlCetak({ rows, info, file, ringkasan }) {
  function tabel(items) {
    const kepala = Object.keys(items[0]).map(k => "<th>" + escHtml(k) + "</th>").join("");
    const isi = items.map(row => "<tr>" + Object.values(row)
      .map(v => "<td>" + escHtml(v) + "</td>").join("") + "</tr>").join("");
    return "<table><thead><tr>" + kepala + "</tr></thead><tbody>" + isi + "</tbody></table>";
  }
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escHtml(file)}</title>
    <style>@page{size:A4 landscape;margin:10mm}body{font:12px Arial;color:#12334c}
    table{width:100%;border-collapse:collapse;margin:12px 0;font-size:${Object.keys(rows[0]).length > 8 ? 9 : 12}px}
    th,td{border:1px solid #bacbd6;padding:5px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
    th{background:#edf5fb}tr{break-inside:avoid}p,h1{margin:4px 0}h1{font-size:18px}</style>
    </head><body><h1>${escHtml(info[1])}</h1>
    ${info.filter((_,i)=>i!==1).map(v=>"<p>"+escHtml(v)+"</p>").join("")}
    ${tabel(ringkasan)}${tabel(rows)}</body></html>`;
}
