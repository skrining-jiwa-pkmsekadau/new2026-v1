<template>
  <section ref="panel" tabindex="-1" v-show="visible" aria-labelledby="judul-data" class="bg-white rounded-2xl border border-slate-200 shadow-sm">
    <div class="p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="judul-data" class="text-lg font-bold text-slate-800">Data Skrining</h2>
        <span role="status" class="text-sm font-semibold text-[#0b3d66] tabular-nums">
          {{ isLoading ? 'Memuat data…' : totalFiltered + (hanyaTerakhir ? ' orang' : ' pemeriksaan') }}
        </span>
      </div>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label="Tampilan data" class="grid grid-cols-2 w-full sm:w-auto p-1 rounded-xl bg-slate-100">
          <button v-for="mode in modes" :key="mode.label" :aria-pressed="hanyaTerakhir === mode.latest"
            @click="$emit('update:hanyaTerakhir', mode.latest)"
            class="min-h-11 px-1 sm:px-5 rounded-lg text-xs min-[375px]:text-sm font-semibold"
            :class="hanyaTerakhir === mode.latest ? 'bg-[#0b3d66] text-white' : 'text-slate-700 hover:bg-slate-200'">
            {{ mode.label }}
          </button>
        </div>
        <p class="text-sm text-slate-600">
          {{ hanyaTerakhir ? 'Satu hasil terakhir tiap pasien dalam periode yang dipilih.' : 'Semua pemeriksaan, termasuk skrining ulang.' }}
        </p>
      </div>
      <div role="group" aria-label="Filter risiko" class="grid grid-cols-4 sm:flex gap-1 sm:gap-2">
        <button v-for="r in risks" :key="r.value" :aria-pressed="filterRisiko === r.value"
          @click="$emit('update:filterRisiko', r.value)"
          class="min-h-11 flex items-center justify-center gap-1.5 sm:px-4 text-xs sm:text-sm font-semibold border rounded-lg"
          :class="filterRisiko === r.value ? 'bg-blue-50 border-[#0f4b80] text-[#0b3d66] ring-1 ring-inset ring-[#0f4b80]' : 'border-slate-200 text-slate-700 hover:bg-slate-50'">
          <span v-if="r.color" aria-hidden="true" class="hidden min-[375px]:inline-block w-2 h-2 rounded-full" :class="r.color"></span>
          {{ r.label }}
        </button>
      </div>
      <div class="flex flex-wrap gap-2">
        <label class="w-full" for="cari-skrining">Cari nama atau NIK</label>
        <input id="cari-skrining" type="search" placeholder="Ketik nama atau NIK"
          :value="editing || !search ? search : 'Pencarian aktif'" autocomplete="off"
          @focus="editing = true" @blur="editing = false"
          @input="search = $event.target.value; onCariInput(search)"
          class="flex-1 min-w-[12rem] rounded-lg border-slate-300 h-11 sm:text-sm" />
        <button class="control" aria-controls="filter-data" :aria-expanded="expanded" @click="expanded = !expanded">
          {{ expanded ? 'Tutup filter' : 'Filter' }}{{ activeCount ? ' (' + activeCount + ')' : '' }}
          <span class="material-symbols-outlined" aria-hidden="true">{{ expanded ? 'expand_less' : 'expand_more' }}</span>
        </button>
        <button v-if="search || activeCount || filterCari || filterRisiko" class="control" @click="resetFilters">Hapus semua filter</button>
      </div>
      <p v-if="!expanded && activeCount" class="text-sm text-slate-700 break-words">
        Filter aktif · {{ activeFilters.join(" · ") }}
      </p>
      <div v-show="expanded" id="filter-data" class="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl">
        <label>Instrumen
          <select
              :value="filterInstr"
              @change="$emit('update:filterInstr', $event.target.value)"
            >
              <option value="">Semua Instrumen</option>
              <option value="MMYS_ANAK">MMYS Anak</option>
              <option value="MMYS_REMAJA">MMYS Remaja</option>
              <option value="PHQ4">PHQ-4</option>
              <option value="EPDS">EPDS</option>
            </select>
        </label>
        <label>Kecamatan
          <select
              :value="filterKecamatan"
              @change="$emit('update:filterKecamatan', $event.target.value)"
            >
              <option value="">Semua Kecamatan</option>
              <option v-for="k in kecamatanList" :key="k" :value="k">
                {{ k }}
              </option>
            </select>
        </label>
        <label>Jenis kelamin
          <select
              :value="filterGender"
              @change="$emit('update:filterGender', $event.target.value)"
            >
              <option value="">Semua jenis kelamin</option>
              <option value="L">Laki-laki</option>
              <option value="P">Perempuan</option>
            </select>
        </label>
        <label>Riwayat
          <select
              :value="filterRiwayat"
              @change="$emit('update:filterRiwayat', $event.target.value)"
            >
              <option value="">Semua Riwayat</option>
              <option value="pertama">Skrining Pertama</option>
              <option value="ulang">Skrining Ulang</option>
            </select>
        </label>
        <label>Sekolah atau kampus
          <select
              :value="filterSekolah"
              @change="$emit('update:filterSekolah', $event.target.value)"
            >
              <option value="">Semua Sekolah/Kampus</option>
              <option v-for="s in semuaSekolahKampusOptions" :key="s" :value="s">
                {{ s }}
              </option>
            </select>
        </label>
        <label>Dari tanggal
          <input type="date" :value="filterTglDari" @change="$emit('update:filterTglDari', $event.target.value)" />
        </label>
        <label>Sampai tanggal
          <input type="date" :value="filterTglSampai" :aria-invalid="tanggalSalah" :aria-describedby="tanggalSalah ? 'galat-data' : undefined" @change="$emit('update:filterTglSampai', $event.target.value)" />
        </label>
        <button v-if="filterTglDari || filterTglSampai" class="control" @click="$emit('clearDates')">Hapus rentang tanggal</button>
      </div>
      <p v-if="tanggalSalah" id="galat-data" role="alert" class="text-sm text-red-700">
        Tanggal akhir harus sama dengan atau setelah tanggal awal.
      </p>
      <div class="flex flex-wrap gap-1 lg:hidden" aria-label="Urutkan berdasarkan" role="group">
        <button v-for="(label, key) in sortLabels" :key="key" class="control"
          :aria-pressed="sortKolom === key" @click="$emit('sort', key)">
          {{ label }} <template v-if="sortKolom === key">
            <span aria-hidden="true">{{ sortAsc ? '↑' : '↓' }}</span>
            <span class="sr-only">{{ sortAsc ? 'urutan naik' : 'urutan turun' }}</span>
          </template>
        </button>
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-x-4 px-4 sm:px-5 pb-2">
      <p class="text-xs text-slate-600">Identitas disamarkan. Buka Detail untuk melihat identitas pasien.</p>
      <button v-if="!extra" class="hidden lg:block text-sm text-[#0f4b80] font-semibold ml-auto min-h-11 hover:underline"
        @click="extra = true; $emit('sort', 'skor_total')">
        Urutkan skor {{ sortKolom === 'skor_total' ? (sortAsc ? '↑' : '↓') : '↕' }}
      </button>
      <button class="min-h-11 text-sm font-semibold text-[#0f4b80] hover:underline"
        :aria-expanded="extra" @click="extra = !extra">
        {{ extra ? 'Sembunyikan' : 'Tampilkan' }} kolom tambahan
      </button>
    </div>
    <div v-if="!pageSlice.length" class="text-center py-10 px-4 border-t text-slate-600 text-sm">
      <p v-if="isLoading">Memuat data skrining…</p>
      <template v-else-if="filterCari || activeCount || filterRisiko">
        <p class="mb-3">Tidak ada hasil yang sesuai. Coba ubah pencarian atau filter.</p>
        <button class="control h-auto min-h-11" @click="resetFilters">Hapus filter</button>
      </template>
      <p v-else>Belum ada data skrining.</p>
    </div>
    <div v-else class="overflow-x-auto">
      <table class="w-full text-sm" aria-label="Hasil skrining">
        <thead class="max-lg:sr-only">
          <tr class="bg-slate-50 border-y border-slate-200">
            <th v-for="(label, key) in columns" :key="key" scope="col"
              :aria-sort="sortKolom === key ? (sortAsc ? 'ascending' : 'descending') : undefined"
              class="px-3 text-left text-xs font-bold text-slate-600 whitespace-nowrap">
              <button v-if="sortLabels[key]" @click="$emit('sort', key)" class="hidden lg:inline-block h-11 hover:text-blue-700">
                {{ label }} <span aria-hidden="true">{{ sortKolom === key ? (sortAsc ? '↑' : '↓') : '↕' }}</span>
              </button>
              <span v-if="sortLabels[key]" class="lg:hidden">{{ label }}</span>
              <template v-else>{{ label }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(d, index) in pageSlice" :key="d.id" class="border-t border-slate-200 hover:bg-blue-50/30 focus-within:bg-blue-50">
            <td class="date">{{ formatTanggalID(d.tanggal_skrining) }}</td>
            <td class="patient">
              <strong :id="'pasien-' + index" class="text-slate-900"><span class="sr-only">Baris {{ paginStart + index }}, </span>{{ namaRingkas(d.nama_lengkap) }}</strong>
              <p class="text-xs mt-1">{{ d.jenis_kelamin || "-" }} · Skrining ke-{{ d.skrining_ke || 1 }}</p>
            </td>
            <td class="age">{{ d.usia ?? "-" }} tahun</td>
            <td class="instrument"><span :class="instrBadgeCls(d.instrumen)">{{ instrLabelText(d.instrumen) }}</span></td>
            <td class="risk"><span :class="riskBadgeCls(risikoExport(d))">{{ namaRisiko[risikoExport(d)] || risikoExport(d) }}</span></td>
            <template v-if="extra">
              <td class="font-mono"><span class="lg:hidden">NIK </span>{{ nomorRingkas(d.nik) }}</td>
              <td class="font-mono"><span class="lg:hidden">HP </span>{{ nomorRingkas(d.nomor_hp || d.no_hp || d.hp) }}</td>
              <td class="font-bold"><span class="lg:hidden">Skor </span>{{ d.skor_total ?? "-" }}</td>
              <td>{{ d.tempat_skrining || "-" }}</td>
            </template>
            <td class="actions" @keydown.esc="closeAction($event.currentTarget)"
              @focusout="onActionBlur">
              <div class="flex items-center gap-2">
                <button :aria-describedby="'pasien-' + index" @click.stop="openAction = null; $emit('openDetail', d, $event)" class="control flex-1">Detail</button>
                <button data-trigger aria-label="Tindakan lainnya" title="Tindakan lainnya" :aria-describedby="'pasien-' + index"
                  :aria-expanded="openAction === d.id" @click="openAction = openAction === d.id ? null : d.id"
                  class="h-11 w-11 text-slate-700 rounded-lg border border-slate-200 text-2xl hover:bg-slate-100">
                  <span aria-hidden="true">⋮</span>
                </button>
              </div>
              <button v-if="openAction === d.id" :aria-describedby="'pasien-' + index" @click="requestDelete(d.id, $event.currentTarget.closest('td'))"
                class="mt-2 min-h-11 w-full text-sm font-semibold text-red-700 rounded-lg bg-red-50 hover:bg-red-100">
                Hapus data
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
      <!-- Pagination -->
      <div v-if="totalFiltered"
        class="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3"
      >
        <p role="status" class="text-sm text-slate-600">
          Menampilkan
          <strong>{{ paginStart }}–{{ paginEnd }}</strong> dari
          <strong>{{ totalFiltered }}</strong> {{ hanyaTerakhir ? 'orang' : 'pemeriksaan' }}
        </p>
        <div class="flex items-center gap-1">
          <button
            @click="changePage(halamanAktif - 1)"
            aria-label="Halaman sebelumnya" :disabled="halamanAktif <= 1"
            class="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span aria-hidden="true" class="material-symbols-outlined text-[16px]"
              >chevron_left</span
            >
          </button>
          <template v-for="(pg,index) in paginPages" :key="index">
            <span
              v-if="pg === '...'"
              class="hidden sm:flex w-6 h-8 items-center justify-center text-slate-400 text-xs"
              >...</span
            >
            <button
              v-else
              :aria-current="pg === halamanAktif ? 'page' : undefined"
              :aria-label="'Halaman ' + pg"
              @click="changePage(pg)"
              :class="[
                'hidden sm:block min-w-11 h-11 rounded-lg text-xs font-bold transition-all',
                pg === halamanAktif
                  ? 'bg-[#0f4b80] text-white shadow-md'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600',
              ]"
            >
              {{ pg }}
            </button>
          </template>
          <span class="sm:hidden text-sm px-3">{{ halamanAktif }} / {{ totalHalaman }}</span>
          <button
            @click="changePage(halamanAktif + 1)"
            aria-label="Halaman berikutnya" :disabled="halamanAktif >= totalHalaman"
            class="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span aria-hidden="true" class="material-symbols-outlined text-[16px]"
              >chevron_right</span
            >
          </button>
        </div>
      </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { namaRisiko } from "@/utils/ringkasanDashboard";
import { namaRingkas, nomorRingkas } from "@/utils/privasiDashboard";
import { formatTanggalID } from "@/utils/helpers";
import { instrBadgeCls, instrLabelText, riskBadgeCls, risikoExport } from "@/utils/badgeHelpers";

const props = defineProps({
  sortKolom: String,
  sortAsc: Boolean,
  isLoading: Boolean,
  visible: { type: Boolean, default: true },
  pageSlice: { type: Array, required: true },
  paginStart: { type: Number, required: true },
  paginEnd: { type: Number, required: true },
  totalFiltered: { type: Number, required: true },
  paginPages: { type: Array, required: true },
  halamanAktif: { type: Number, required: true },
  totalHalaman: { type: Number, required: true },
  hanyaTerakhir: Boolean,
  filterCari: { type: String, default: "" },
  filterInstr: { type: String, default: "" },
  filterRisiko: { type: String, default: "" },
  filterKecamatan: { type: String, default: "" },
  filterGender: { type: String, default: "" },
  filterRiwayat: { type: String, default: "" },
  filterSekolah: { type: String, default: "" },
  filterTglDari: { type: String, default: "" },
  filterTglSampai: { type: String, default: "" },
  kecamatanList: { type: Array, required: true },
  semuaSekolahKampusOptions: { type: Array, required: true },
});

const emit = defineEmits([
  "update:hanyaTerakhir",
  "update:filterCari",
  "update:filterInstr",
  "update:filterRisiko",
  "update:filterKecamatan",
  "update:filterGender",
  "update:filterRiwayat",
  "update:filterSekolah",
  "update:filterTglDari",
  "update:filterTglSampai",
  "clearDates",
  "reset",
  "sort",
  "changePage",
  "openDetail",
  "deleteRequest",
]);

const panel = ref(null);
const tanggalSalah = computed(() => Boolean(props.filterTglSampai && props.filterTglDari > props.filterTglSampai));
const extra = ref(false);
const openAction = ref(null);
const modes = [
  { label: "Per pasien", latest: true },
  { label: "Per pemeriksaan", latest: false },
];
const risks = [
  { value: "", label: "Semua" },
  { value: "High Risk", label: "Tinggi", color: "bg-red-600" },
  { value: "Moderate Risk", label: "Sedang", color: "bg-amber-500" },
  { value: "Low Risk", label: "Rendah", color: "bg-emerald-600" },
];

function closeAction(cell) {
  if (openAction.value === null) return;
  openAction.value = null;
  cell.querySelector("[data-trigger]")?.focus();
}

function requestDelete(id, cell) {
  closeAction(cell);
  emit("deleteRequest", id);
}

function closeOutside(event) {
  if (!event.target.closest(".actions")) openAction.value = null;
}

function onActionBlur(event) {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) openAction.value = null;
}

onMounted(() => document.addEventListener("pointerdown", closeOutside));
watch(() => [props.visible, props.pageSlice, extra.value], () => { openAction.value = null; });
const editing = ref(false);
const expanded = ref(false);
const search = ref(props.filterCari);
const activeFilters = computed(() => [
  instrLabelText(props.filterInstr), props.filterKecamatan,
  { L: "Laki-laki", P: "Perempuan" }[props.filterGender],
  { pertama: "Skrining pertama", ulang: "Skrining ulang" }[props.filterRiwayat],
  props.filterSekolah,
  props.filterTglDari && "Dari " + formatTanggalID(props.filterTglDari),
  props.filterTglSampai && "Sampai " + formatTanggalID(props.filterTglSampai),
].filter(Boolean));
const activeCount = computed(() => activeFilters.value.length);

const sortLabels = { tanggal_skrining: "Tanggal", nama_lengkap: "Nama", skor_total: "Skor" };
const columns = computed(() => ({
  tanggal_skrining: "Tanggal", nama_lengkap: "Pasien", usia: "Usia",
  instrumen: "Instrumen", risiko: "Risiko",
  ...(extra.value ? { nik: "NIK", hp: "No. HP", skor_total: "Skor", tempat: "Tempat" } : {}),
  aksi: "Aksi",
}));

function changePage(page) {
  emit("changePage", page);
  panel.value?.focus({ preventScroll: true });
  panel.value?.scrollIntoView({block:"start"});
}

watch(() => props.visible, visible => {
  if (!visible && cariTimeout) {
    clearTimeout(cariTimeout);
    if (search.value.toLowerCase() !== props.filterCari) emit("update:filterCari", search.value.toLowerCase());
  }
});

watch(() => props.filterCari, value => {
  if (search.value.toLowerCase() !== value) search.value = value;
});

function resetFilters() {
  clearTimeout(cariTimeout);
  search.value = "";
  emit("reset");
}

let cariTimeout = null;

function onCariInput(v) {
  clearTimeout(cariTimeout);
  cariTimeout = setTimeout(() => {
    emit("update:filterCari", v.toLowerCase());
  }, 300);
}

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", closeOutside);
  if (cariTimeout) clearTimeout(cariTimeout);
});
</script>

<style scoped>
section { scroll-margin-top: 5rem; }
.control {
  @apply inline-flex items-center justify-center gap-1 h-11 px-3 text-sm font-semibold rounded-lg border border-blue-200 text-[#0f4b80] bg-blue-50 hover:bg-blue-100;
}
.control[aria-pressed="true"] { @apply bg-[#0f4b80] text-white; }
label { @apply grid gap-1 text-sm font-semibold text-slate-700 min-w-0; }
label input, select { @apply min-w-0 w-full rounded-lg h-11 border-slate-300 font-normal text-base sm:text-sm; }
td { @apply px-3 py-3 text-sm text-slate-700; overflow-wrap: anywhere; }
td span.rounded-full { @apply text-xs; }
@media (max-width: 1023px) {
  table { display: block; }
  tbody { @apply grid grid-cols-1 md:grid-cols-2 md:divide-x; }
  tbody tr { @apply grid grid-cols-2 gap-3 p-4 items-center; }
  td { @apply p-0; }
  .actions { grid-column: span 2; }
  .age { text-align: right; }
  .instrument { grid-column: span 2; }
  .risk { grid-area: 1 / 2; text-align: right; }
  .date { grid-area: 1 / 1; }
}
</style>
