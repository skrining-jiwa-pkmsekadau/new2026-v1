import { describe, expect, it } from "vitest";
import { susunLaporan, isiEkspor, htmlCetak, instrumen } from "@/utils/laporan";

const data = [
  ["A","2026-01-02","High Risk","PHQ4","Sekolah A","Utara"],
  ["A","2026-02-02","Low Risk","PHQ4","Sekolah B","Selatan"],
  ["B","2026-02-03","Moderate Risk","MMYS_REMAJA","Sekolah A","Utara"],
].map(([idPasien,tanggal_skrining,tingkat_risiko,kuesioner,nama_sekolah,kecamatan],id) => ({
  id, nama_lengkap:"Nama Rahasia", nik:"000000000000000" + idPasien, nomor_hp:"081234567890",
  alamat:"Alamat Rahasia", kesimpulan_klinis:"Catatan Rahasia", tanggal_skrining,
  tingkat_risiko, instrumen:kuesioner, nama_sekolah, kecamatan, skor_total:0,
}));
const buat = (opsi = {}) => susunLaporan(data,{jenis:"rekap", kuesioner:instrumen, ...opsi});

describe("Laporan skrining", () => {
  it("memisahkan total pemeriksaan dan hasil terakhir tiap orang", () => {
    expect(buat().ringkasan).toEqual([
      {Dasar:"Pasien",Total:2,Tinggi:0,Sedang:1,Rendah:1},
      {Dasar:"Pemeriksaan",Total:3,Tinggi:1,Sedang:1,Rendah:1},
    ]);
    expect(buat({pasien:true}).baris[0].Bulan).toBe("Februari 2026");
    expect(buat({pasien:true,sampai:"2026-01-02"}).baris[0].Tinggi).toBe(1);
  });
  it("menggabungkan filter tanpa menghitung ulang hasil lama", () => {
    const pilihan = { kecamatan:"Utara", sekolah:"Sekolah A", kuesioner:["PHQ4"] };
    expect(buat(pilihan).sumber).toHaveLength(1);
    expect(buat({...pilihan,pasien:true}).sumber).toHaveLength(0);
    expect(buat({kuesioner:[]}).sumber).toHaveLength(0);
  });
  it.each(["rekap","sekolah","wilayah","instrumen"])("mengelompokkan %s tanpa identitas", jenis => {
    const ekspor = isiEkspor(buat({jenis}),true);
    expect(ekspor.rows).toHaveLength(2);
    expect(ekspor.rows.reduce((n,r)=>n+r.Total,0)).toBe(3);
    expect(JSON.stringify(ekspor)+htmlCetak(ekspor)).not.toMatch(/Rahasia|000000000000000|081234567890|NIK/);
  });
  it("membatasi data individu standar di kedua format", () => {
    const laporan = buat({jenis:"individu",dari:"2026-01-02",sampai:"2026-02-02"});
    const isi = isiEkspor(laporan);
    expect(isi.file).toContain("2026-01-02_2026-02-02");
    expect(isi.rows).toHaveLength(2);
    expect(isi.rows[0]["Skor Total"]).toBe(0);
    expect(JSON.stringify(isi)+htmlCetak(isi)).not.toMatch(/Rahasia|000000000000000|081234567890|NIK/);
    expect(isiEkspor(laporan,true).rows[0].Alamat).toBe("Alamat Rahasia");
    expect(isiEkspor(laporan,true,true).rows[0]).not.toHaveProperty("Alamat");
    expect(isiEkspor(laporan,true,true).rows[0].NIK).toBe(data[0].nik);
  });
  it("menampilkan teks nama sekolah sebagai teks biasa saat dicetak", () => {
    const sekolah = "SMA <A> & B";
    const laporan = susunLaporan([{...data[0],nama_sekolah:sekolah}],{jenis:"sekolah",sekolah,kuesioner:instrumen});
    expect(htmlCetak(isiEkspor(laporan))).toContain("SMA &lt;A&gt; &amp; B");
  });
});
