<template>
  <section aria-labelledby="judul-grafik" class="space-y-4 text-slate-800">
    <div class="flex flex-wrap gap-3 items-center justify-between">
      <h2 id="judul-grafik" class="text-xl sm:text-2xl font-bold text-[#0b3d66]">Grafik skrining</h2>
      <div class="flex flex-wrap gap-2">
        <label class="flex items-center gap-2">Periode
        <select v-model="periode" @change="pilihPeriode">
          <option value="semua">Semua periode</option>
          <option value="minggu">Minggu ini</option>
          <option value="bulan">Bulan ini</option>
          <option value="tahun">Tahun ini</option>
          <option value="pilih">Pilih tanggal</option>
        </select>
        </label>
        <button class="btn" aria-controls="filter-grafik" :aria-expanded="terbuka" @click="terbuka=!terbuka">
          {{ terbuka ? 'Tutup filter' : 'Filter' }}{{ aktif.length ? ' ('+aktif.length+')' : '' }}
        </button>
        <button v-if="aktif.length || periode !== 'semua'" class="btn" @click="reset">Atur ulang</button>
      </div>
    </div>
    <div v-if="periode==='pilih'" class="grid gap-3 sm:grid-cols-2">
      <label>Dari tanggal<input type="date" v-model="filter.dari" /></label>
      <label>Sampai tanggal<input type="date" v-model="filter.sampai"
        :aria-invalid="tanggalSalah" :aria-describedby="tanggalSalah ? 'status-grafik' : undefined" /></label>
    </div>
    <div v-show="terbuka" id="filter-grafik" class="panel grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label>Kecamatan
        <select v-model="filter.kecamatan" @change="filter.desa=''">
          <option value="">Semua kecamatan</option>
          <option v-for="item in kecamatan" :key="item">{{ item }}</option>
        </select>
      </label>
      <label>Desa atau kelurahan
        <select v-model="filter.desa">
          <option value="">Semua desa</option>
          <option v-for="item in desa" :key="item">{{ item }}</option>
        </select>
      </label>
      <label>Sekolah atau kampus
        <select v-model="filter.nama_sekolah">
          <option value="">Semua sekolah dan kampus</option>
          <option v-for="item in sekolah" :key="item">{{ item }}</option>
        </select>
      </label>
      <label>Jenis kelamin
        <select v-model="filter.jenis_kelamin">
          <option value="">Semua jenis kelamin</option>
          <option value="L">Laki-laki</option>
          <option value="P">Perempuan</option>
        </select>
      </label>
      <label>Instrumen
        <select v-model="filter.instrumen">
          <option value="">Semua instrumen</option>
          <option v-for="k in instrumen" :key="k" :value="k">{{ instrLabelText(k) }}</option>
        </select>
      </label>
    </div>
    <p v-if="periode!=='semua' || aktif.length" class="note break-words">{{ deskripsi }}</p>
    <p v-if="pesan" id="status-grafik" class="panel text-sm" role="status">{{ pesan }}</p>
    <template v-else>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-live="polite">
        <div class="rounded-2xl bg-[#0b3d66] text-white p-4">
          <p class="text-sm font-semibold">Pasien</p>
          <strong class="text-3xl">{{ pasien.length }}</strong>
          <p class="text-xs mt-1">Hasil terakhir tiap orang</p>
        </div>
        <div v-for="r in risiko" :key="r.key" class="panel" :class="r.teks">
          <p class="text-sm font-semibold">Risiko {{ r.label.toLowerCase() }}</p>
          <strong class="text-3xl">{{ statistik[r.key] }}</strong>
          <p class="text-xs mt-1">{{ persen(statistik[r.key], pasien.length) }} dari pasien</p>
        </div>
      </div>

      <TrenBulanan class="panel" :bulan="bulan" :total="pemeriksaan.length" />

      <div v-if="pasien.length" class="panel space-y-4">
        <h3 class="font-bold text-lg">Perbandingan risiko</h3>
        <p class="note">Setiap pasien dihitung sekali berdasarkan hasil terakhir dalam periode yang dipilih. Filter lainnya diterapkan setelah itu.</p>
        <div role="group" aria-label="Kelompok perbandingan" class="flex flex-wrap gap-2">
          <button v-for="(label,k) in tab" :key="k" class="btn" :aria-pressed="kelompok===k" @click="kelompok=k">{{ label }}</button>
        </div>
        <div v-if="utama" class="rounded-xl bg-blue-50 p-4 text-sm text-[#0b3d66] break-words" role="status">
          <strong>{{ utama.nama }}</strong> memiliki {{ utama.total }} pasien.
          Dari jumlah tersebut, {{ utama.risikoTinggi }} orang ({{ persen(utama.risikoTinggi,utama.total) }}) berada dalam kategori risiko tinggi.
        </div>
        <p v-if="kecil" class="note">Kelompok kecil berisi kurang dari {{ batasKelompokKecil }} orang. Persentasenya mudah berubah jika satu hasil berubah.</p>
        <div class="flex flex-wrap gap-2 items-center justify-between">
          <div class="flex flex-wrap gap-3 text-xs font-semibold">
            <span v-for="r in risiko" :key="r.key" class="flex items-center gap-1">
              <span class="rounded-full w-2.5 h-2.5" :class="r.warna"></span>{{ r.label }}
            </span>
          </div>
          <div role="group" aria-label="Skala batang" class="flex gap-1">
            <button class="btn" :aria-pressed="!jumlah" @click="jumlah=false">Persentase</button>
            <button class="btn" :aria-pressed="jumlah" @click="jumlah=true">Jumlah orang</button>
          </div>
        </div>
        <p class="note">{{ jumlah ? 'Panjang batang menunjukkan jumlah pasien dibandingkan kelompok terbesar.' : 'Setiap batang mewakili 100% pasien dalam kelompok tersebut.' }}</p>
        <div class="divide-y divide-slate-200">
          <article v-for="row in rows" :key="row.nama" class="py-4">
            <div class="grid gap-3 md:grid-cols-[190px_minmax(0,1fr)]">
              <div class="break-words text-sm">
                <h4 class="font-bold">{{ row.nama }}</h4>
                {{ row.total }} orang
                <span v-if="row.total < batasKelompokKecil" class="small">Kelompok kecil</span>
              </div>
              <div>
                <div class="rounded-full h-4 flex overflow-hidden bg-slate-100" aria-hidden="true">
                  <div v-for="r in risiko" :key="r.key" :class="r.warna" :style="{width: row[r.key]*100/(jumlah ? terbesar : row.total)+'%'}"></div>
                </div>
                <div class="grid grid-cols-3 gap-1 pt-2">
                  <div v-for="r in risiko" :key="r.key" class="text-xs" :class="r.teks">
                    {{ r.label }}
                    <p><strong class="text-sm">{{ row[r.key] }}</strong> ({{ persen(row[r.key],row.total) }})</p>
                  </div>
                </div>
              </div>
            </div>
            <details v-if="row.desa.length" class="text-sm">
              <summary class="cursor-pointer py-3 font-semibold text-[#0f4b80]">Lihat desa ({{ row.desa.length }})</summary>
              <div v-for="d in row.desa" :key="d.nama" class="bg-slate-50 p-3 rounded-lg mb-2 break-words">
                <strong>{{ d.nama }}</strong> · {{ d.total }} orang
                <span v-if="d.total < batasKelompokKecil" class="small">Kelompok kecil</span>
                <div class="rounded-full my-2 h-2 flex overflow-hidden bg-slate-200" aria-hidden="true">
                  <div v-for="r in risiko" :key="r.key" :class="r.warna" :style="{width: d[r.key]*100/(jumlah ? terbesar : d.total)+'%'}"></div>
                </div>
                <div class="flex gap-2 flex-wrap text-xs">
                  <span v-for="r in risiko" :key="r.key" :class="r.teks">{{ r.label }} {{ d[r.key] }}</span>
                </div>
              </div>
            </details>
          </article>
        </div>
      </div>

      <p v-else class="panel text-sm">Ada pemeriksaan yang sesuai, tetapi tidak ada hasil terakhir pasien yang cocok dengan filter ini.</p>
      <div v-if="pasien.length" class="grid md:grid-cols-2 gap-4">
        <div class="panel space-y-3">
          <h3 class="font-bold">Kelompok dengan pasien risiko tinggi terbanyak</h3>
          <p class="note">Berdasarkan {{ tab[kelompok].toLowerCase() }}, diurutkan menurut jumlah orang.</p>
          <p v-if="!prioritas.length" class="note">Tidak ada pasien dengan risiko tinggi.</p>
          <div v-for="r in prioritas" :key="r.nama" class="flex justify-between gap-2 text-sm">
            <span class="min-w-0 break-words">{{ r.nama }} <span v-if="r.total < batasKelompokKecil" class="small">Kelompok kecil</span></span>
            <strong class="text-red-700 shrink-0">{{ r.risikoTinggi }} dari {{ r.total }}</strong>
          </div>
        </div>
        <div class="panel space-y-3">
          <h3 class="font-bold">Jenis kuesioner pada hasil terakhir</h3>
          <div v-for="item in alat" :key="item.nama">
            <div class="flex justify-between gap-2 text-sm">
              <span>{{ item.nama }}</span>
              <span>{{ item.total }} orang · {{ persen(item.total,pasien.length) }}</span>
            </div>
            <div class="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div class="h-full bg-[#1972a3]" :style="{width: item.total*100/(pasien.length || 1)+'%'}"></div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import TrenBulanan from "./dashboard/TrenBulanan.vue";
import { batasKelompokKecil, dataGrafik, kelompokRisiko, risiko, trenBulanan, urutPrioritas } from "@/utils/grafik";
import { persen, rentangPeriode } from "@/utils/ringkasanDashboard";
import { instrLabelText } from "@/utils/badgeHelpers";
import { formatTanggalID } from "@/utils/helpers";
import { hitungStatistikSkrining } from "@/utils/statistik";

const props = defineProps({ data: { type: Array, default: () => [] }, loading: Boolean, loadFailed: Boolean });
const tab = { usia: "Usia", jenis_kelamin: "Jenis kelamin", kecamatan: "Wilayah", nama_sekolah: "Sekolah atau kampus", instrumen: "Instrumen" };
const instrumen = ["MMYS_ANAK","MMYS_REMAJA","PHQ4","EPDS"];
const kelompok = ref("usia");
const jumlah = ref(false);
const periode = ref("semua");
const terbuka = ref(false);
const awal = () => ({ dari:"", sampai:"", kecamatan:"", desa:"", jenis_kelamin:"", nama_sekolah:"", instrumen:"" });
const filter = reactive(awal());
function reset() {
  periode.value = "semua";
  Object.assign(filter,awal());
}
function pilihPeriode() {
  Object.assign(filter, rentangPeriode(periode.value === "pilih" ? "bulan" : periode.value));
}
function pilihan(key, data = props.data) {
  return [...new Set(data.map(d=>d[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"id"));
}
const kecamatan = computed(()=>pilihan("kecamatan"));
const desa = computed(()=>pilihan("desa",props.data.filter(d=>!filter.kecamatan || d.kecamatan===filter.kecamatan)));
const sekolah = computed(()=>pilihan("nama_sekolah"));
const aktif = computed(()=>[filter.kecamatan, filter.desa, filter.nama_sekolah,
  {L:"Laki-laki",P:"Perempuan"}[filter.jenis_kelamin], instrLabelText(filter.instrumen)].filter(Boolean));
const deskripsi = computed(()=>[
  filter.dari && filter.sampai && formatTanggalID(filter.dari)+" – "+formatTanggalID(filter.sampai),
  ...aktif.value,
].filter(Boolean).join(" · "));
const hasil = computed(()=>dataGrafik(props.data,filter));
const pemeriksaan = computed(()=>hasil.value.pemeriksaan);
const bulan = computed(()=>trenBulanan(pemeriksaan.value));
const pasien = computed(()=>hasil.value.pasien);
const statistik = computed(()=>hitungStatistikSkrining(pasien.value));
const tanggalSalah = computed(() => Boolean(filter.sampai && filter.dari > filter.sampai));
const pesan = computed(()=>{
  if (props.loading) return "Memuat grafik…";
  if (props.loadFailed) return "Gagal memuat grafik. Tekan Perbarui untuk mencoba lagi.";
  if (periode.value==="pilih" && (!filter.dari || !filter.sampai)) return "Lengkapi tanggal awal dan akhir.";
  if (tanggalSalah.value) return "Tanggal akhir harus sama dengan atau setelah tanggal awal.";
  if (!pemeriksaan.value.length) return "Tidak ada pemeriksaan yang sesuai. Ubah periode atau filter.";
  return "";
});
const rows = computed(()=>kelompokRisiko(pasien.value, kelompok.value));
const terbesar = computed(()=>Math.max(1,...rows.value.map(d=>d.total)));
const prioritas = computed(()=>rows.value.filter(d=>d.risikoTinggi).sort(urutPrioritas).slice(0,3));
const utama = computed(()=>prioritas.value[0] || rows.value.find(d=>d.total===terbesar.value));
const kecil = computed(()=>rows.value.some(r=>r.total<batasKelompokKecil || r.desa.some(d=>d.total<batasKelompokKecil)));
const alat = computed(()=>instrumen.map(k=>({
  nama: instrLabelText(k), total:pasien.value.filter(d=>d.instrumen===k).length,
})));
</script>

<style scoped>
.panel { @apply min-w-0 rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5; }
.note { @apply text-sm text-slate-600; }
.btn { @apply min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-[#0f4b80] hover:bg-blue-50; }
.btn[aria-pressed=true] { @apply text-white bg-[#0f4b80] border-[#0f4b80]; }
label { @apply grid gap-1 min-w-0 text-sm font-semibold; }
select,input { @apply h-11 min-w-0 max-w-full rounded-lg border-slate-300 text-base sm:text-sm font-normal; }
.small { @apply inline-block rounded-md px-2 py-1 text-xs font-semibold bg-amber-50 text-amber-900; }
</style>
