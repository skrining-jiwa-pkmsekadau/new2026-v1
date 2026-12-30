<template>
  <section ref="panel" tabindex="-1" v-show="visible" aria-labelledby="judul-data" class="bg-white rounded-2xl border border-slate-200 shadow-sm">
    <div class="p-4 sm:p-5 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 id="judul-data" class="text-lg font-bold text-slate-800">Data Skrining</h2>
        <span role="status" class="text-sm text-slate-600">
          {{ isLoading ? 'Memuat data…' : totalFiltered + ' hasil' }}
        </span>
      </div>
      <p v-if="hanyaTerakhir" class="text-sm font-semibold text-[#0b3d66]">Hanya hasil terakhir setiap orang dalam periode terpilih.</p>
      <div class="flex flex-wrap gap-2">
        <input type="search" aria-label="Cari nama atau NIK" placeholder="Cari nama atau NIK"
          :value="editing || !search ? search : 'Pencarian aktif'" autocomplete="off"
          @focus="editing = true" @blur="editing = false"
          @input="search = $event.target.value; onCariInput(search)"
          class="flex-1 min-w-[12rem] rounded-lg border-slate-300 h-11 sm:text-sm" />
        <button class="control" aria-controls="filter-data" :aria-expanded="expanded" @click="expanded = !expanded">
          {{ expanded ? 'Tutup filter' : 'Filter' }}{{ activeCount ? ' (' + activeCount + ')' : '' }}
          <span class="material-symbols-outlined" aria-hidden="true">{{ expanded ? 'expand_less' : 'expand_more' }}</span>
        </button>
        <button v-if="search || activeCount || filterCari || hanyaTerakhir" class="control" @click="resetFilters">Hapus semua filter</button>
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
        <label>Risiko
          <select
              :value="filterRisiko"
              @change="$emit('update:filterRisiko', $event.target.value)"
            >
              <option value="">Semua Risiko</option>
              <option value="Low Risk">Risiko rendah</option>
              <option value="Moderate Risk">Risiko sedang</option>
              <option value="High Risk">Risiko tinggi</option>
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
          <input type="date" :value="filterTglSampai" @change="$emit('update:filterTglSampai', $event.target.value)" />
        </label>
        <button v-if="filterTglDari || filterTglSampai" class="control" @click="$emit('clearDates')">Hapus rentang tanggal</button>
      </div>
      <p v-if="filterTglDari && filterTglSampai && filterTglDari > filterTglSampai" role="alert" class="text-sm text-red-700">
        Tanggal akhir harus sama dengan atau setelah tanggal awal.
      </p>
      <div class="flex flex-wrap gap-1 lg:hidden" aria-label="Urutkan berdasarkan" role="group">
        <button v-for="(label, key) in sortLabels" :key="key" class="control"
          :aria-pressed="sortKolom === key" @click="$emit('sort', key)">
          {{ label }} <span v-if="sortKolom === key">{{ sortAsc ? '↑' : '↓' }}</span>
        </button>
      </div>
    </div>

    <p class="px-4 sm:px-5 pb-3 text-xs text-slate-600">Identitas disamarkan. Buka Detail untuk melihat identitas pasien.</p>
    <div v-if="!pageSlice.length" class="text-center py-10 px-4 border-t text-slate-600 text-sm">
      <p v-if="isLoading">Memuat data skrining…</p>
      <template v-else-if="filterCari || activeCount || hanyaTerakhir">
        <p class="mb-3">Tidak ada hasil yang sesuai. Coba ubah pencarian atau filter.</p>
        <button class="control" @click="resetFilters">Tampilkan semua data</button>
      </template>
      <p v-else>Belum ada data skrining.</p>
    </div>
    <div v-else class="overflow-x-auto">
      <table class="w-full text-sm" aria-label="Hasil skrining">
        <thead class="hidden lg:table-header-group">
          <tr class="bg-slate-50 border-y border-slate-200">
            <th v-for="(label, key) in columns" :key="key" scope="col"
              :aria-sort="sortKolom === key ? (sortAsc ? 'ascending' : 'descending') : undefined"
              class="px-3 text-left text-xs font-bold text-slate-600 whitespace-nowrap">
              <button v-if="sortLabels[key]" @click="$emit('sort', key)" class="h-11 hover:text-blue-700">
                {{ label }} {{ sortKolom === key ? (sortAsc ? '↑' : '↓') : '↕' }}
              </button>
              <template v-else>{{ label }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="d in pageSlice" :key="d.id" class="border-t border-slate-200 hover:bg-blue-50/30">
            <td class="date">{{ formatTanggalID(d.tanggal_skrining) }}</td>
            <td class="patient">
              <strong class="text-slate-900">{{ namaRingkas(d.nama_lengkap) }}</strong>
              <p class="text-xs mt-1">{{ d.usia || "-" }} th · {{ d.jenis_kelamin || "-" }} · Skrining ke-{{ d.skrining_ke || 1 }}</p>
            </td>
            <td class="font-mono"><span class="lg:hidden">NIK </span>{{ nomorRingkas(d.nik) }}</td>
            <td class="font-mono"><span class="lg:hidden">HP </span>{{ nomorRingkas(d.nomor_hp || d.no_hp || d.hp) }}</td>
            <td><span :class="instrBadgeCls(d.instrumen)">{{ instrLabelText(d.instrumen) }}</span></td>
            <td class="font-bold"><span class="lg:hidden">Skor </span>{{ d.skor_total ?? "-" }}</td>
            <td class="risk"><span :class="riskBadgeCls(risikoExport(d))">{{ namaRisiko[risikoExport(d)] || risikoExport(d) }}</span></td>
            <td class="place">{{ d.tempat_skrining || "-" }}</td>
            <td class="actions">
              <div class="flex items-center gap-3">
                <button @click.stop="$emit('openDetail', d, $event)" class="control flex-1">Detail</button>
                <button @click.stop="$emit('deleteRequest', d.id)" aria-label="Hapus data" title="Hapus data"
                  class="grid place-items-center h-11 w-11 text-red-700 rounded-lg hover:bg-red-50">
                  <span aria-hidden="true" class="material-symbols-outlined">delete</span>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
      <!-- Pagination -->
      <div v-if="totalFiltered"
        class="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3"
      >
        <p class="text-xs text-slate-500">
          Menampilkan
          <strong>{{ paginStart }}–{{ paginEnd }}</strong> dari
          <strong>{{ totalFiltered }}</strong> data
        </p>
        <div class="flex items-center gap-1">
          <button
            @click="changePage(halamanAktif - 1)"
            aria-label="Halaman sebelumnya" :disabled="halamanAktif <= 1"
            class="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span class="material-symbols-outlined text-[16px]"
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
            <span class="material-symbols-outlined text-[16px]"
              >chevron_right</span
            >
          </button>
        </div>
      </div>
  </section>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount } from "vue";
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
const editing = ref(false);
const expanded = ref(false);
const search = ref(props.filterCari);
const activeFilters = computed(() => [
  instrLabelText(props.filterInstr), namaRisiko[props.filterRisiko], props.filterKecamatan,
  { L: "Laki-laki", P: "Perempuan" }[props.filterGender],
  { pertama: "Skrining pertama", ulang: "Skrining ulang" }[props.filterRiwayat],
  props.filterSekolah,
  props.filterTglDari && "Dari " + formatTanggalID(props.filterTglDari),
  props.filterTglSampai && "Sampai " + formatTanggalID(props.filterTglSampai),
].filter(Boolean));
const activeCount = computed(() => activeFilters.value.length);

const sortLabels = { tanggal_skrining: "Tanggal", nama_lengkap: "Nama", skor_total: "Skor" };
const columns = {
  tanggal_skrining: "Tanggal", nama_lengkap: "Nama", nik: "NIK", hp: "No. HP",
  instrumen: "Instrumen", skor_total: "Skor", risiko: "Risiko", tempat: "Tempat", aksi: "Aksi",
};

function changePage(page) {
  emit("changePage", page);
  panel.value?.focus({ preventScroll: true });
  panel.value?.scrollIntoView();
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
  if (cariTimeout) clearTimeout(cariTimeout);
});
</script>

<style scoped>
section { scroll-margin-top: 5rem; }
.control {
  @apply inline-flex items-center justify-center gap-1 h-11 px-3 text-sm font-semibold rounded-lg border border-blue-200 text-[#0f4b80] bg-blue-50 hover:bg-blue-100;
}
.control[aria-pressed="true"] { @apply bg-[#0f4b80] text-white; }
label { @apply grid gap-1 text-xs font-semibold text-slate-700 min-w-0; }
label input, select { @apply min-w-0 w-full rounded-lg h-11 border-slate-300 font-normal text-base sm:text-sm; }
td { @apply px-3 py-3 text-sm text-slate-700; overflow-wrap: anywhere; }
td span.rounded-full { @apply text-xs; }
@media (max-width: 1023px) {
  table { display: block; }
  tbody { @apply grid grid-cols-1 md:grid-cols-2 md:divide-x; }
  tr { @apply grid grid-cols-2 gap-3 p-4 items-center; }
  td { @apply p-0; }
  .patient, .actions, .place { grid-column: span 2; }
  .risk { grid-area: 1 / 2; text-align: right; }
  .date { grid-area: 1 / 1; }
  .place { @apply text-xs text-slate-600; }
}
</style>
