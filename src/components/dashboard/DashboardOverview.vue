<template>
  <section aria-labelledby="ringkasan" class="space-y-4 text-slate-800">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="ringkasan" class="text-xl sm:text-2xl font-bold text-[#0b3d66]">Ringkasan skrining kesehatan jiwa</h2>
        <p class="note">{{ tanggalHariIni }}</p>
      </div>
      <label class="text-sm font-semibold flex flex-wrap gap-2 items-center">
        Periode
        <select v-model="pilihan" class="field">
          <option value="semua">Semua periode</option>
          <option value="minggu">Minggu ini</option>
          <option value="bulan">Bulan ini</option>
          <option value="tahun">Tahun ini</option>
          <option value="pilih">Pilih tanggal</option>
        </select>
      </label>
    </div>
    <div v-if="pilihan === 'pilih'" class="grid sm:grid-cols-2 gap-3 text-sm font-semibold">
      <label class="min-w-0">Dari tanggal<input type="date" class="field block w-full" v-model="dari" /></label>
      <label class="min-w-0">Sampai tanggal<input type="date" class="field block w-full" v-model="sampai"
        :aria-invalid="tanggalSalah" :aria-describedby="tanggalSalah ? 'galat-beranda' : undefined" /></label>
    </div>
    <p v-else-if="periode.dari" class="note">{{ formatTanggalID(periode.dari) }} – {{ formatTanggalID(periode.sampai) }}</p>
    <p v-if="loadFailed" role="alert" class="text-red-800">Gagal memuat data terbaru. Tekan Perbarui untuk mencoba lagi.</p>
    <p v-if="isLoading && !data.length" role="status">Memuat data skrining…</p>
    <p v-else-if="pilihan === 'pilih' && (!dari || !sampai)" role="status">Lengkapi tanggal awal dan akhir.</p>
    <p v-else-if="tanggalSalah" id="galat-beranda" role="alert" class="text-red-800">
      Tanggal akhir harus sama dengan atau setelah tanggal awal.
    </p>
    <div v-else-if="!total && !loadFailed" class="panel text-center" role="status">
      <p>Belum ada pemeriksaan pada periode ini.</p>
      <button v-if="pilihan !== 'semua'" class="action mt-3" @click="pilihan = 'semua'">Lihat semua periode</button>
    </div>
    <template v-else-if="total">
      <div class="rounded-2xl bg-[#0b3d66] text-white p-4 sm:p-6 grid lg:grid-cols-[2fr_3fr] gap-5 items-center">
        <div class="grid grid-cols-2 gap-3">
          <div v-for="c in totals" :key="c.label" class="flex flex-col justify-between">
            <h3 class="text-sm font-medium text-blue-100">{{ c.label }}</h3>
            <div>
              <p class="text-3xl sm:text-4xl font-bold my-1 tabular-nums">{{ c.count }}</p>
              <p v-if="pilihan === 'semua'" class="text-xs text-blue-100">{{ c.month }} bulan ini</p>
            </div>
          </div>
        </div>
        <div class="border-t lg:border-t-0 lg:border-l border-white/25 pt-4 lg:pt-0 lg:pl-6">
          <p aria-live="polite" class="leading-relaxed text-sm sm:text-base">
            Sebanyak <strong>{{ orang.length }} orang</strong> menjalani <strong>{{ total }} pemeriksaan</strong>.
            Berdasarkan hasil terakhir setiap orang, {{ pasien.risikoTinggi }} orang ({{ persen(pasien.risikoTinggi, orang.length) }})
            masuk kategori risiko tinggi, {{ pasien.risikoSedang }} orang risiko sedang, dan {{ pasien.risikoRendah }} orang risiko rendah.
          </p>
          <div class="flex flex-wrap gap-2 mt-4">
            <button class="action" @click="$emit('lihatData', periode)">Lihat data</button>
            <button class="action" @click="$emit('buatLaporan', periode)">Buat laporan</button>
          </div>
        </div>
      </div>
      <div class="grid lg:grid-cols-2 gap-4">
        <section v-for="grup in kelompok" :key="grup.title" class="panel" :aria-label="grup.title">
          <h3>{{ grup.title }}</h3>
          <p class="note">{{ grup.description }}</p>
          <button v-for="r in risks" :key="r.key" :disabled="!grup.stats[r.field]"
            :aria-label="namaRisiko[r.key] + ', ' + grup.stats[r.field] + ' ' + grup.unit"
            @click="$emit('lihatData', { ...periode, risk: r.key, terakhir: grup.terakhir })"
            class="w-full flex items-center gap-1 sm:gap-3 border-b last:border-0 py-4 text-sm enabled:hover:bg-blue-50 disabled:text-slate-500">
            <span class="w-2.5 h-2.5 shrink-0 rounded-full" :class="r.color"></span>
            <span class="mr-auto text-left font-semibold">{{ namaRisiko[r.key] }}</span>
            <strong class="tabular-nums">{{ grup.stats[r.field] }}</strong>
            <span class="text-slate-600 w-14 text-right tabular-nums">{{ persen(grup.stats[r.field], grup.count) }}</span>
            <span aria-hidden="true" class="material-symbols-outlined text-[#0f4b80]">chevron_right</span>
          </button>
        </section>
      </div>
      <div class="panel">
        <h3>Jenis kuesioner yang digunakan</h3>
        <p class="note">Persentase dari {{ total }} pemeriksaan, termasuk pemeriksaan ulang.</p>
        <div class="grid sm:grid-cols-2 gap-x-8 gap-y-4 mt-4">
          <div v-for="(label, key) in instruments" :key="key">
            <div class="flex justify-between text-sm gap-2">
              <span>{{ label }}</span>
              <span class="shrink-0"><strong>{{ statistik[key] }}</strong> · {{ persen(statistik[key], total) }}</span>
            </div>
            <div class="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full bg-[#1972a3] rounded-full" :style="{ width: statistik[key] / total * 100 + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { formatTanggalID, keTanggalLokal } from "@/utils/helpers";
import { hitungStatistikSkrining } from "@/utils/statistik";
import { dalamPeriode, namaRisiko, persen, rentangPeriode, terakhirPerOrang } from "@/utils/ringkasanDashboard";

defineEmits(["lihatData", "buatLaporan"]);
const props = defineProps({ data: { type: Array, required: true }, isLoading: Boolean, loadFailed: Boolean });
const hari = new Date();
const tanggalHariIni = formatTanggalID(keTanggalLokal(hari));
const pilihan = ref("semua");
const dari = ref(rentangPeriode("bulan", hari).dari);
const sampai = ref(keTanggalLokal(hari));
const tanggalSalah = computed(() => pilihan.value === "pilih" && Boolean(sampai.value && dari.value > sampai.value));
const periode = computed(() => ({
  pilihan: pilihan.value,
  ...(pilihan.value === "pilih" ? { dari: dari.value, sampai: sampai.value } : rentangPeriode(pilihan.value, hari)),
}));
const pemeriksaan = computed(() => dalamPeriode(props.data, periode.value.dari, periode.value.sampai));
const total = computed(() => pemeriksaan.value.length);
const orang = computed(() => terakhirPerOrang(pemeriksaan.value));
const statistik = computed(() => hitungStatistikSkrining(pemeriksaan.value));
const pasien = computed(() => hitungStatistikSkrining(orang.value));
const bulanAktif = keTanggalLokal(hari).slice(0, 7);
const bulanIni = d => String(d.tanggal_skrining || "").slice(0, 7) === bulanAktif;
const totals = computed(() => [
  { label: "Jumlah orang yang diperiksa", count: orang.value.length, month: orang.value.filter(bulanIni).length },
  { label: "Jumlah pemeriksaan", count: total.value, month: pemeriksaan.value.filter(bulanIni).length },
]);
const kelompok = computed(() => [
  { title: "Hasil terakhir setiap orang", description: "Pilih tingkat risiko untuk melihat daftar orang dalam periode ini.",
    stats: pasien.value, count: orang.value.length, unit: "orang", terakhir: true },
  { title: "Seluruh hasil pemeriksaan", description: "Satu orang bisa diperiksa lebih dari sekali. Pilih risiko untuk melihat semua hasilnya.",
    stats: statistik.value, count: total.value, unit: "pemeriksaan", terakhir: false },
]);
const instruments = { mMysAnak: "MMYS Anak", mMysRemaja: "MMYS Remaja", phq4: "PHQ-4", epds: "EPDS" };
const risks = [
  { key: "High Risk", field: "risikoTinggi", color: "bg-red-600" },
  { key: "Moderate Risk", field: "risikoSedang", color: "bg-amber-500" },
  { key: "Low Risk", field: "risikoRendah", color: "bg-emerald-600" },
];
</script>

<style scoped>
.panel { @apply rounded-2xl bg-white border border-slate-200 p-4 sm:p-6; }
h3 { @apply font-bold; }
.note { @apply mt-1 text-sm text-slate-600; }
.field { @apply min-w-0 max-w-full rounded-lg border-slate-300 h-11 text-base sm:text-sm font-normal; }
.action { @apply min-h-11 px-3 rounded-lg bg-white text-[#0b3d66] font-bold text-sm hover:bg-blue-100; }
</style>
