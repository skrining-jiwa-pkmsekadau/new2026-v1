import { expect, it } from "vitest";
import { dataGrafik, kelompokRisiko, trenBulanan } from "@/utils/grafik";

const data = [
  { id:1, nik:"A", usia:11, tanggal_skrining:"2025-12-31", tingkat_risiko:"High Risk", instrumen:"MMYS_ANAK", kecamatan:"Utara", desa:"A", nama_sekolah:"SD", jenis_kelamin:"L" },
  { id:2, nik:"A", usia:12, tanggal_skrining:"2026-02-01", tingkat_risiko:"Low Risk", instrumen:"MMYS_REMAJA", kecamatan:"Utara", desa:"B", nama_sekolah:"SMP", jenis_kelamin:"L" },
  { id:3, nik:"B", usia:17, tanggal_skrining:"2026-02-03", tingkat_risiko:"Moderate Risk", instrumen:"MMYS_REMAJA", kecamatan:"Utara", desa:"A", nama_sekolah:"SMP", jenis_kelamin:"P" },
];
it("memisahkan jumlah pemeriksaan dan hasil terakhir dalam periode",()=>{
  expect(dataGrafik(data,{}).pemeriksaan).toHaveLength(3);
  expect(dataGrafik(data,{}).pasien).toEqual(data.slice(1));
  expect(dataGrafik(data,{dari:"2025-12-31",sampai:"2026-01-01"}).pasien).toEqual([data[0]]);
});
it("memilih hasil terakhir sebelum menyaring kuesioner",()=>{
  expect(dataGrafik(data,{instrumen:"MMYS_ANAK"})).toEqual({pemeriksaan:[data[0]],pasien:[]});
});
it("menggabungkan filter kecamatan, desa, sekolah, dan jenis kelamin",()=>{
  const filter={kecamatan:"Utara",desa:"A",nama_sekolah:"SMP",jenis_kelamin:"P"};
  expect(dataGrafik(data,filter).pasien).toEqual([data[2]]);
  expect(dataGrafik(data,{...filter,desa:"B"}).pemeriksaan).toEqual([]);
});
it("menyisipkan bulan kosong dan mengurutkan lintas tahun",()=>{
  expect(trenBulanan([...data].reverse()).map(b=>b.jumlah)).toEqual([1,0,2]);
  expect(trenBulanan([{}])).toEqual([]);
});
it("mempertahankan batas kelompok usia dan menandai umur kosong",()=>{
  const ages = [0,5,6,11,12,17,18,25,26,45,46,65,66,null];
  expect(kelompokRisiko(ages.map(usia=>({usia})),"usia").map(r=>r.total)).toEqual([2,2,2,2,2,2,1,1]);
});
it.each(["usia","jenis_kelamin","kecamatan","nama_sekolah","instrumen"])("jumlah tiap risiko konsisten untuk %s",jenis=>{
  const rows = kelompokRisiko(dataGrafik(data,{}).pasien,jenis);
  for (const [key,n] of Object.entries({total:2,risikoTinggi:0,risikoSedang:1,risikoRendah:1})) {
    expect(rows.reduce((sum,row)=>sum+row[key],0)).toBe(n);
  }
});
it("mempertahankan rincian desa dalam kecamatan",()=>{
  const [row]=kelompokRisiko(data,"kecamatan");
  expect(row.desa.map(r=>[r.nama,r.total])).toEqual([["A",2],["B",1]]);
});
