<template>
  <section aria-labelledby="judul-laporan" class="space-y-4 text-slate-800">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="judul-laporan" class="text-xl sm:text-2xl font-bold text-[#0b3d66]">Buat laporan skrining</h2>
      <button class="text-sm font-semibold text-[#0f4b80] min-h-11" @click="aturPeriode()">Atur ulang</button>
    </div>
    <div class="grid lg:grid-cols-[minmax(340px,2fr)_minmax(0,3fr)] gap-4 items-start">
      <div class="panel divide-y divide-slate-200">
        <div class="pb-4 space-y-3">
          <label class="block">
            <span class="step">1</span> Jenis laporan
            <select v-model="opsi.jenis" class="field mt-2">
              <option v-for="(judul, key) in jenisLaporan" :key="key" :value="key">{{ judul }}</option>
            </select>
          </label>
          <div role="group" aria-label="Dasar perhitungan" class="grid grid-cols-2 bg-slate-100 p-1 rounded-xl">
            <button v-for="mode in modes" :key="mode.label" class="choice" :aria-pressed="opsi.pasien === mode.pasien"
              @click="opsi.pasien = mode.pasien">{{ mode.label }}</button>
          </div>
          <p class="note">{{ opsi.pasien ? 'Satu hasil terakhir per orang dalam periode ini, lalu filter diterapkan.' : 'Semua pemeriksaan yang sesuai, termasuk skrining ulang.' }}</p>
        </div>
        <div class="py-4 space-y-3">
          <h3><span class="step">2</span> Periode</h3>
          <div class="grid grid-cols-2 gap-2">
            <button v-for="(label,key) in presets" :key="key" class="choice border border-slate-200"
              :aria-pressed="preset === key" @click="pilihPeriode({ pilihan: key, ...rentangPeriode(key) })">{{ label }}</button>
          </div>
          <div class="grid min-[440px]:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
            <label>Dari tanggal<input type="date" class="field" v-model="opsi.dari" @input="preset = 'pilih'" /></label>
            <label>Sampai tanggal<input type="date" class="field" v-model="opsi.sampai" @input="preset = 'pilih'"
              :aria-invalid="terbalik" :aria-describedby="terbalik ? 'galat-laporan' : undefined" /></label>
          </div>
          <p v-if="terbalik" id="galat-laporan" role="alert" class="text-sm text-red-700">Tanggal akhir harus sama dengan atau setelah tanggal awal.</p>
        </div>
        <div class="pt-4 space-y-3">
          <h3><span class="step">3</span> Filter tambahan</h3>
          <fieldset>
            <legend class="text-sm font-semibold">Jenis kuesioner</legend>
            <div class="grid grid-cols-2 gap-x-2">
              <label v-for="k in instrumen" :key="k" class="flex items-center gap-2 min-h-11">
                <input type="checkbox" v-model="opsi.kuesioner" :value="k" />{{ instrLabelText(k) }}
              </label>
            </div>
          </fieldset>
          <label class="block">Kecamatan
            <select v-model="opsi.kecamatan" class="field">
              <option value="">Semua kecamatan</option>
              <option v-for="k in wilayah" :key="k">{{ k }}</option>
            </select>
          </label>
          <label class="block">Sekolah atau kampus
            <select v-model="opsi.sekolah" class="field">
              <option value="">Semua sekolah dan kampus</option>
              <option v-for="s in sekolah" :key="s">{{ s }}</option>
            </select>
          </label>
          <button class="primary w-full lg:hidden" @click="preview.focus(); preview.scrollIntoView()">Lihat pratinjau</button>
        </div>
      </div>

      <div ref="preview" tabindex="-1" class="panel space-y-4 scroll-mt-20">
        <h3><span class="step">4</span> Pratinjau laporan</h3>
        <div class="rounded-xl bg-[#0b3d66] text-white p-4 break-words">
          <p class="font-bold">{{ laporan.judul }}</p>
          <p class="text-sm text-blue-100 mt-1">{{ laporan.tanggal }}</p>
          <p class="text-sm text-blue-100">{{ laporan.filter }}</p>
        </div>
        <p v-if="pesan" role="status" class="text-sm text-slate-700 py-5">{{ pesan }}</p>
        <template v-else>
          <div class="grid grid-cols-2 gap-3">
            <div v-for="(r,i) in laporan.ringkasan" :key="r.Dasar" class="rounded-xl p-3 border"
              :class="opsi.pasien === (i===0) ? 'bg-blue-50 border-blue-300' : 'border-slate-200'">
              <p class="text-xs sm:text-sm font-semibold">{{ r.Dasar }}</p>
              <strong class="text-2xl tabular-nums">{{ r.Total }}</strong>
              <div v-for="(warna,k) in warnaRisiko" :key="k" class="flex flex-wrap justify-between gap-1 text-xs sm:text-sm mt-1">
                <span :class="warna">{{ k }}</span><strong>{{ r[k] }}</strong>
              </div>
            </div>
          </div>
          <details v-if="opsi.jenis !== 'instrumen'" class="text-sm">
            <summary class="cursor-pointer py-2 font-semibold text-[#0f4b80]">Jumlah per kuesioner</summary>
            <div class="grid grid-cols-2 gap-2">
              <p v-for="k in opsi.kuesioner" :key="k" class="flex flex-wrap justify-between gap-1 bg-slate-50 rounded-lg p-2">
                {{ instrLabelText(k) }} <strong>{{ laporan.sumber.filter(d => d.instrumen === k).length }}</strong>
              </p>
            </div>
          </details>
          <div class="flex flex-wrap justify-between gap-2 text-sm font-semibold">
            <span>{{ bagian }}</span>
            <span role="status">{{ laporan.sumber.length }} {{ opsi.pasien ? 'orang' : 'pemeriksaan' }}</span>
          </div>
          <div tabindex="0" role="region" aria-label="Rincian laporan" class="overflow-auto max-h-72 rounded-lg border">
            <table class="w-full text-xs sm:text-sm text-left">
              <thead class="sticky top-0 bg-slate-100">
                <tr><th v-for="k in Object.keys(baris[0])" :key="k" scope="col">{{ k }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="(row,i) in baris" :key="i" class="border-t">
                  <td v-for="(value,k) in row" :key="k" class="break-words">
                    <span class="sm:hidden text-slate-600">{{ k }}</span>
                    <span>{{ value }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="individu" class="space-y-2">
            <p class="note">Pratinjau menampilkan hingga 5 baris tanpa identitas. Berkas mencakup semua hasil yang sesuai.</p>
            <label class="flex gap-2 items-center min-h-11">
              <input type="checkbox" v-model="identitas" /> Sertakan identitas pasien
            </label>
            <div v-if="identitas" class="p-3 rounded-lg bg-amber-50 text-amber-950">
              <p role="alert" class="text-sm">Berkas akan memuat nama, NIK, sekolah dan hasil klinis. Excel juga memuat nomor HP dan alamat. Simpan dan bagikan hanya kepada petugas berwenang.</p>
              <label class="flex items-start gap-2 mt-3">
                <input type="checkbox" v-model="konfirmasi" /> Saya memerlukan identitas dan berwenang mengunduhnya.
              </label>
            </div>
          </div>
          <p v-if="!identitas" class="note">Tanpa nama, NIK, nomor HP, dan alamat pasien. Jaga kerahasiaan hasil, terutama untuk kelompok kecil.</p>
          <div class="grid sm:grid-cols-2 gap-2">
            <button class="primary" :disabled="!boleh" @click="unduh('excel')">Unduh Excel (.xlsx)</button>
            <button class="primary" :disabled="!boleh" @click="unduh('pdf')">Cetak / Simpan PDF</button>
          </div>
          <p class="note">Untuk PDF, pilih “Simpan sebagai PDF” di jendela cetak.</p>
        </template>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, reactive, ref, watch } from "vue";
import * as XLSX from "xlsx";
import { useToast } from "@/composables/useToast";
import { DATA_WILAYAH } from "@/constants/wilayah";
import { instrLabelText } from "@/utils/badgeHelpers";
import { rentangPeriode } from "@/utils/ringkasanDashboard";
import { jenisLaporan, instrumen, susunLaporan, barisIndividu, isiEkspor, htmlCetak } from "@/utils/laporan";

const props = defineProps({
  semuaData: { type: Array, required: true },
  semuaSekolahKampusOptions: { type: Array, required: true },
  visible: Boolean, loading: Boolean, loadFailed: Boolean,
});
const { showToast } = useToast();
const presets = { minggu: "Minggu ini", bulan: "Bulan ini", tahun: "Tahun ini", semua: "Semua periode" };
const modes = [{ label: "Per pasien", pasien: true }, { label: "Per pemeriksaan", pasien: false }];
const warnaRisiko = { Tinggi: "text-red-700", Sedang: "text-amber-800", Rendah: "text-emerald-800" };
const preview = ref(null);
const preset = ref("semua");
const identitas = ref(false);
const konfirmasi = ref(false);
const awal = () => ({
  jenis: "rekap", pasien: false, dari: "", sampai: "",
  sekolah: "", kecamatan: "", kuesioner: [...instrumen],
});
const opsi = reactive(awal());

function pilihPeriode({ pilihan, dari, sampai }) {
  preset.value = pilihan;
  opsi.dari = dari;
  opsi.sampai = sampai;
}

function aturPeriode(periode = { pilihan: "semua", dari: "", sampai: "" }) {
  Object.assign(opsi, awal());
  pilihPeriode(periode);
}
defineExpose({ aturPeriode });

function opsiUnik(daftar, kolom) {
  return [...new Set([...daftar, ...props.semuaData.map(d => d[kolom]).filter(Boolean)])].sort((a,b) => a.localeCompare(b,"id"));
}
const sekolah = computed(() => opsiUnik(props.semuaSekolahKampusOptions, "nama_sekolah"));
const wilayah = computed(() => opsiUnik(Object.keys(DATA_WILAYAH), "kecamatan"));
const individu = computed(() => opsi.jenis === "individu");
const laporan = computed(() => susunLaporan(props.semuaData, opsi));
const bagian = computed(() => ({
  rekap: "Rekap bulanan", sekolah: "Risiko per sekolah atau kampus", wilayah: "Risiko per kecamatan",
  instrumen: "Risiko per instrumen", individu: "Contoh data individu",
})[opsi.jenis]);
const baris = computed(() => individu.value
  ? laporan.value.sumber.slice(0,5).map((d,i) => barisIndividu(d,i))
  : laporan.value.baris);
const terbalik = computed(() => Boolean(opsi.sampai && opsi.dari > opsi.sampai));
const pesan = computed(() => {
  if (props.loading) return "Memuat data laporan…";
  if (props.loadFailed) return "Data gagal dimuat. Tekan Perbarui untuk mencoba lagi.";
  if (terbalik.value) return "Periksa kembali rentang tanggal.";
  if (!opsi.kuesioner.length) return "Pilih setidaknya satu jenis kuesioner.";
  if (!laporan.value.sumber.length) return "Tidak ada hasil yang sesuai. Ubah periode atau filter.";
  return "";
});

function samarkan() {
  identitas.value = false;
  konfirmasi.value = false;
}
watch(opsi, samarkan);
watch([() => props.visible, () => props.semuaData, () => props.loading], samarkan);
watch(identitas, () => { konfirmasi.value = false; });
const boleh = computed(() => !pesan.value && (!identitas.value || (individu.value && konfirmasi.value)));

function excel({rows, info, file, ringkasan}) {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows);
  ws["!cols"] = Object.keys(rows[0]).map(key => ({
    wch: ["Alamat", "Rekomendasi", "Kesimpulan Klinis"].includes(key) ? 44 : Math.max(20, key.length + 4),
  }));
  XLSX.utils.book_append_sheet(wb, ws, "Data Skrining");
  const rekap = XLSX.utils.aoa_to_sheet([...info.map(s => [s]), [], Object.keys(ringkasan[0]), ...ringkasan.map(r => Object.values(r))]);
  rekap["!cols"] = [{ wch: 36 }, ...Array.from({length:4}, () => ({wch:14}))];
  XLSX.utils.book_append_sheet(wb, rekap, "Ringkasan");
  XLSX.writeFile(wb, file + ".xlsx");
}

function cetak(isi) {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:none";
  frame.title = "Cetak laporan";
  frame.onload = () => {
    const win = frame.contentWindow;
    win.onafterprint = () => frame.remove();
    win.focus();
    win.print();
  };
  frame.srcdoc = htmlCetak(isi);
  document.body.appendChild(frame);
}

function unduh(format) {
  if (!boleh.value) return;
  try {
    const isi = isiEkspor(laporan.value, identitas.value, format === "pdf");
    if (format === "pdf") cetak(isi);
    else excel(isi);
  } catch {
    showToast("Laporan gagal dibuat. Silakan coba lagi.", "error");
  } finally {
    samarkan();
  }
}
</script>

<style scoped>
.panel { @apply min-w-0 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm; }
h3, label:has(select) { @apply text-base font-bold; }
label { @apply min-w-0 text-sm font-medium; }
.step { @apply inline-grid place-items-center h-7 w-7 mr-1 rounded-full bg-blue-50 text-[#0b3d66] text-sm font-bold; }
.field { @apply block mt-1 min-w-0 w-full rounded-lg border-slate-300 h-11 text-base sm:text-sm font-normal; }
input[type=checkbox] { @apply shrink-0 w-5 h-5 rounded border-slate-400 text-[#0f4b80]; }
.note { @apply text-sm leading-relaxed text-slate-600; }
.choice { @apply min-h-11 px-1 rounded-lg text-xs min-[380px]:text-sm font-semibold hover:bg-blue-50; }
.choice[aria-pressed=true], .primary { @apply bg-[#0f4b80] text-white; }
.primary { @apply min-h-11 rounded-lg text-sm px-2 font-bold hover:bg-[#0b3d66] disabled:opacity-50 disabled:cursor-not-allowed; }
th, td { @apply p-2 text-left; }
th { @apply font-semibold; }
@media (max-width: 639px) {
  table, tbody { display: block; }
  thead { @apply sr-only; }
  tbody tr { @apply grid gap-1 p-3; }
  tbody td { @apply flex justify-between gap-3 p-0 text-sm; }
  td span:last-child { @apply min-w-0 text-right font-semibold; overflow-wrap: anywhere; }
}
</style>
