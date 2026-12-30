<template>
  <div class="petugas flex flex-col min-h-screen bg-slate-50 pb-[calc(5rem+env(safe-area-inset-bottom))]">
    <button class="skip" @click="fokusKonten">Langsung ke isi halaman</button>
    <button class="skip" @click="fokusMenu">Ke menu petugas</button>
    <!-- MAIN AREA -->
    <div class="flex-1 flex flex-col w-full">
      <!-- TOPBAR -->
      <header
        class="sticky top-0 z-30 bg-[#0b3d66] border-b border-white/10 shadow-sm px-4 py-0"
      >
        <div class="flex items-center gap-2 h-16 max-w-7xl mx-auto">
          <div
            class="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-md shrink-0"
          >
            <span aria-hidden="true" class="material-symbols-outlined text-white text-[18px]">health_and_safety</span>
          </div>
          <div class="flex-1 min-w-0">
            <h1 class="text-white font-bold text-sm leading-none flex items-center gap-2">
              PIJAR
              <span class="px-2 py-0.5 rounded-full bg-white/20 text-xs font-bold tracking-wider uppercase">Admin</span>
            </h1>
            <p class="text-blue-100 text-xs truncate">
              {{ currentTitle }}<span class="hidden min-[380px]:inline"> · Puskesmas Sekadau</span>
            </p>
          </div>
          <button title="Perbarui data" aria-label="Perbarui data" :disabled="store.isLoading" @click="refreshData"
            class="flex items-center justify-center min-w-11 h-11 gap-2 rounded-lg text-white hover:bg-white/10 disabled:opacity-60">
            <span aria-hidden="true" class="material-symbols-outlined" :class="{ 'animate-spin': store.isLoading }">refresh</span>
            <span class="hidden sm:inline text-sm">Perbarui</span>
          </button>
          <button title="Keluar" aria-label="Keluar" @click="showLogoutConfirm = true"
            class="flex items-center justify-center min-w-11 h-11 gap-2 rounded-lg text-white hover:bg-white/10 sm:px-3">
            <span aria-hidden="true" class="material-symbols-outlined">logout</span>
            <span class="hidden sm:inline text-sm">Keluar</span>
          </button>
        </div>
      </header>

      <!-- MAIN CONTENT -->
      <main ref="konten" tabindex="-1" :aria-label="currentTitle" class="flex-1 px-3 sm:px-4 py-4 sm:py-6 w-full max-w-[1312px] mx-auto">
        <!-- ═══ DASHBOARD VIEW ═══ -->
        <DashboardOverview
          v-show="activeView === 'dashboard'"
          :data="store.semuaData"
          :isLoading="store.isLoading"
          :loadFailed="loadFailed"
          @lihatData="showRisk"
          @buatLaporan="openReport"
        />

        <!-- ═══ DATA VIEW ═══ -->
        <DataSkriningTable
          :visible="activeView === 'data'"
          :pageSlice="pageSlice"
          :isLoading="store.isLoading"
          :sortKolom="store.sortKolom"
          :sortAsc="store.sortAsc"
          :paginStart="paginStart"
          :paginEnd="paginEnd"
          :totalFiltered="store.dataFilter.length"
          :paginPages="paginPages"
          :halamanAktif="store.halamanAktif"
          :totalHalaman="totalHalaman"
          :hanyaTerakhir="store.hanyaTerakhir"
          @update:hanyaTerakhir="v => { store.hanyaTerakhir = v; store.terapkanFilter(); }"
          :filterCari="store.filterCari"
          :filterInstr="store.filterInstr"
          :filterRisiko="store.filterRisiko"
          :filterKecamatan="store.filterKecamatan"
          :filterGender="store.filterGender"
          :filterRiwayat="store.filterRiwayat"
          :filterSekolah="store.filterSekolah"
          :filterTglDari="store.filterTglDari"
          :filterTglSampai="store.filterTglSampai"
          :kecamatanList="kecamatanList"
          :semuaSekolahKampusOptions="semuaSekolahKampusOptions"
          @update:filterCari="v => { store.filterCari = v; store.terapkanFilter(); }"
          @update:filterInstr="v => { store.filterInstr = v; store.terapkanFilter(); }"
          @update:filterRisiko="v => { store.filterRisiko = v; store.terapkanFilter(); }"
          @update:filterKecamatan="v => { store.filterKecamatan = v; store.terapkanFilter(); }"
          @update:filterGender="v => { store.filterGender = v; store.terapkanFilter(); }"
          @update:filterRiwayat="v => { store.filterRiwayat = v; store.terapkanFilter(); }"
          @update:filterSekolah="v => { store.filterSekolah = v; store.terapkanFilter(); }"
          @update:filterTglDari="v => { store.filterTglDari = v; store.terapkanFilter(); }"
          @update:filterTglSampai="v => { store.filterTglSampai = v; store.terapkanFilter(); }"
          @clearDates="store.filterTglDari = ''; store.filterTglSampai = ''; store.terapkanFilter();"
          @reset="resetAll"
          @sort="store.sortTabel"
          @changePage="store.gantiHalaman"
          @openDetail="openDetail"
          @deleteRequest="id => confirmDeleteId = id"
        />

        <!-- ═══ GRAFIK VIEW ═══ -->
        <div
          v-show="activeView === 'grafik'"
          class="flex flex-col gap-4 max-w-7xl mx-auto w-full"
        >
          <GrafikMudah :data="store.semuaData" :loading="store.isLoading" :loadFailed="loadFailed" />
        </div>

        <!-- ═══ LAPORAN VIEW ═══ -->
        <LaporanExport ref="laporan"
          v-show="activeView === 'laporan'"
          :visible="activeView === 'laporan'"
          :loading="store.isLoading"
          :loadFailed="loadFailed"
          :semuaData="store.semuaData"
          :semuaSekolahKampusOptions="semuaSekolahKampusOptions"
        />
      </main>
    </div>
    <!-- end main area -->

    <!-- ═══ MODAL DETAIL ═══ -->
    <ModalDetailSkrining
      ref="modalDetailRef"
      :detail="selectedDetail"
      :riwayatPasien="riwayatPasien"
      @close="selectedDetail = null"
      @buatRujukan="buatSuratRujukan"
    />

    <!-- ═══ KONFIRMASI HAPUS ═══ -->
    <ModalKonfirmasi
      :visible="!!confirmDeleteId"
      type="danger"
      title="Hapus Data Skrining?"
      :message="deleteMessage"
      confirmText="Ya, Hapus"
      cancelText="Batal"
      @confirm="doDelete"
      @cancel="confirmDeleteId = null"
    />

    <!-- ═══ KONFIRMASI LOGOUT ═══ -->
    <ModalKonfirmasi
      :visible="showLogoutConfirm"
      type="warning"
      title="Keluar dari halaman petugas?"
      message="Anda akan keluar dari halaman petugas. Pastikan semua pekerjaan sudah tersimpan."
      confirmText="Ya, Keluar"
      cancelText="Batal"
      @confirm="doLogout"
      @cancel="showLogoutConfirm = false"
    />

    <!-- BOTTOM NAVIGATION -->
    <BottomNav
      :menuItems="menuItems"
      :activeView="activeView"
      @update:activeView="changeView"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { useRouter } from "vue-router";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useSkriningStore } from "@/stores/skriningStore";
import { useToast } from "@/composables/useToast";
import { formatTanggalID } from "@/utils/helpers";
import { namaRingkas, nomorRingkas } from "@/utils/privasiDashboard";
import { DATA_WILAYAH } from "@/constants/wilayah";
import ModalKonfirmasi from "@/components/ModalKonfirmasi.vue";
import GrafikMudah from "@/components/GrafikMudah.vue";
import DashboardOverview from "@/components/dashboard/DashboardOverview.vue";
import DataSkriningTable from "@/components/dashboard/DataSkriningTable.vue";
import ModalDetailSkrining from "@/components/dashboard/ModalDetailSkrining.vue";
import LaporanExport from "@/components/dashboard/LaporanExport.vue";
import BottomNav from "@/components/dashboard/BottomNav.vue";

const router = useRouter();
const store = useDashboardStore();
const skriningStore = useSkriningStore();
const { showToast } = useToast();

// ── Shared State ──
const selectedDetail = ref(null);
const modalDetailRef = ref(null);
const confirmDeleteId = ref(null);
const deleteMessage = computed(() => {
  const row = store.semuaData.find(d => d.id === confirmDeleteId.value);
  if (!row) return "Data yang dihapus tidak dapat dikembalikan.";
  return `Hapus skrining ${namaRingkas(row.nama_lengkap)} (NIK ${nomorRingkas(row.nik)}) tanggal ${formatTanggalID(row.tanggal_skrining)}? Data yang dihapus tidak dapat dikembalikan.`;
});
const showLogoutConfirm = ref(false);
const laporan = ref(null);
const loadFailed = ref(false);
const activeView = ref("dashboard");

const menuItems = computed(() => [
  { key: "dashboard", label: "Beranda", icon: "dashboard" },
  {
    key: "data",
    label: "Data Skrining",
    icon: "table_view",
    badge: store.semuaData.length || null,
  },
  { key: "grafik", label: "Grafik", icon: "bar_chart" },
  { key: "laporan", label: "Laporan", icon: "summarize" },
]);

const currentTitle = computed(() => {
  const found = menuItems.value.find((m) => m.key === activeView.value);
  return found ? found.label : "Beranda";
});

const kecamatanList = Object.keys(DATA_WILAYAH);

const semuaSekolahKampusOptions = [
  "SMA NEGERI 01",
  "SMA KARYA",
  "SMK KELING KUMANG",
  "SMK AMALIYAH",
  "SMK NEGERI 01",
  "SMA AL RAHMAH",
  "SMA NEGERI 02",
  "SMA NEGERI 05",
  "MTS AL RAHMAH",
  "SMP IT AR RAYYAN",
  "SMP NEGERI 10",
  "SMPK SANTO GABRIEL",
  "SMP NEGERI 01",
  "MTS NEGERI",
  "SMP NEGERI 05",
  "SMP NEGERI 03",
  "SDB SLAMET RIYADI",
  "SD SWASTA FILIPI",
  "SD NEGERI 01 SEKADAU",
  "SD NEGERI 04",
  "SD NEGERI 21",
  "SD /MIN SEKADAU",
  "SD NEGERI 14 SUNGAI PUTAT",
  "SD NEGERI 03",
  "SD NEGERI 47",
  "SD IT AR RAYYAN",
  "SD AL RAHMAH",
  "SD NEGERI 17",
  "SD NEGERI 18 PANGKIN",
  "SD NEGERI 06",
  "SD NEGERI 26 TERIBANG",
  "SD NEGERI 27",
  "SD NEGERI 44 SUNGAI AKAR",
  "SD NEGERI SEJIRAK EMPERANANG",
  "SD NEGERI 06 PENITI",
  "SD NEGERI 38 MERAH AIR",
  "SD NEGERI 19 SERIRANG",
  "SD NEGERI 20 SERAMPUK",
  "SD NEGERI 30 AMAK",
  "SD NEGERI 51",
  "SD NEGERI 46 ENSALANG",
  "SD NEGERI 41 ENSALI",
  "SD NEGERI 16 TELUK PASIR",
  "SD NEGERI 03 TANJUNG",
  "Institute Keling Kumang",
  "Universitas Terbuka",
  "Lainnya",
];

// ── Lifecycle ──
onMounted(async () => {
  if (!store.adminUser) {
    const { db } = await import("@/services/supabase");
    const {
      data: { session },
    } = await db.auth.getSession();
    if (session) {
      store.adminUser = session.user;
      store.adminSession = session;
    } else {
      router.replace("/login");
      return;
    }
  }
  try {
    await store.fetchSemuaData();
    loadFailed.value = false;
    store.terapkanFilter();
  } catch {
    loadFailed.value = true;
    showToast("Gagal memuat data.", "error");
  }
});

// ── Riwayat Pasien (History for selected NIK) ──
const riwayatPasien = computed(() => {
  if (!selectedDetail.value || !selectedDetail.value.nik) return [];
  return store.semuaData
    .filter((d) => d.nik === selectedDetail.value.nik)
    .sort(
      (a, b) => new Date(b.tanggal_skrining) - new Date(a.tanggal_skrining),
    );
});

// ── Pagination ──
const totalHalaman = computed(
  () => Math.ceil(store.dataFilter.length / store.perHalaman) || 1,
);
const paginStart = computed(() =>
  store.dataFilter.length === 0
    ? 0
    : (store.halamanAktif - 1) * store.perHalaman + 1,
);
const paginEnd = computed(() =>
  Math.min(store.halamanAktif * store.perHalaman, store.dataFilter.length),
);
const pageSlice = computed(() => {
  const s = (store.halamanAktif - 1) * store.perHalaman;
  return store.dataFilter.slice(s, s + store.perHalaman);
});
const paginPages = computed(() => {
  const p = [],
    h = store.halamanAktif,
    t = totalHalaman.value;
  for (let i = 1; i <= t; i++) {
    if (i === 1 || i === t || (i >= h - 1 && i <= h + 1)) p.push(i);
    else if (i === h - 2 || i === h + 2) p.push("...");
  }
  return p;
});

// ── Actions ──
function openReport(periode) {
  laporan.value.aturPeriode(periode);
  changeView("laporan");
}

function showRisk({ dari, sampai, risk = "", terakhir = false }) {
  store.resetSemuaFilter();
  store.filterTglDari = dari;
  store.filterTglSampai = sampai;
  store.hanyaTerakhir = terakhir;
  store.filterRisiko = risk;
  store.terapkanFilter();
  changeView("data");
}

const konten = ref(null);
function fokusKonten() {
  konten.value?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function fokusMenu() {
  konten.value?.closest(".petugas")?.querySelector('nav [aria-current="page"]')?.focus();
}
function changeView(view) {
  activeView.value = view;
  nextTick(fokusKonten);
}

function openDetail(d, ev) {
  selectedDetail.value = d;
  modalDetailRef.value?.open(ev?.currentTarget ?? null);
}

function resetAll() {
  const terakhir = store.hanyaTerakhir;
  store.resetSemuaFilter();
  if (terakhir) {
    store.hanyaTerakhir = true;
    store.terapkanFilter();
  }
  showToast("Semua filter dihapus.", "info");
}

async function refreshData() {
  try {
    await store.fetchSemuaData();
    loadFailed.value = false;
    store.terapkanFilter();
    showToast("Data diperbarui.", "success");
  } catch {
    loadFailed.value = true;
    showToast("Gagal memuat data.", "error");
  }
}

async function doDelete() {
  const id = confirmDeleteId.value;
  confirmDeleteId.value = null;
  if (!id) return;
  try {
    await store.hapusRecord(id);
    if (store.hanyaTerakhir) store.terapkanFilter();
    if (selectedDetail.value?.id === id) selectedDetail.value = null;
    showToast("Data berhasil dihapus.", "success");
  } catch {
    showToast("Gagal menghapus data.", "error");
  }
}

async function doLogout() {
  showLogoutConfirm.value = false;
  await store.logout();
  router.push("/login");
  showToast("Berhasil logout.", "success");
}

function buatSuratRujukan(d) {
  skriningStore.setPatientData({
    nama_lengkap: d.nama_lengkap,
    nik: d.nik,
    usia: d.usia,
    tanggal_lahir: d.tanggal_lahir,
    jenis_kelamin: d.jenis_kelamin,
    alamat: d.alamat,
    nomor_hp: d.nomor_hp || d.no_hp || d.hp,
    tanggal_skrining: d.tanggal_skrining,
  });
  skriningStore.setInstrumen(d.instrumen);
  skriningStore.setHasilSkrining({
    skor_total: d.skor_total,
    risk_level: d.tingkat_risiko,
    badge: d.kesimpulan_klinis,
    urgent: d.tingkat_risiko === 'High Risk' || d.tingkat_risiko === 'Moderate Risk',
  });
  router.push('/rujukan');
}
</script>

<style>
.petugas .skip {
  position: fixed;
  left: 1rem;
  top: 0.5rem;
  z-index: 100;
  transform: translateY(-160%);
  @apply rounded-lg bg-white text-[#0b3d66] px-4 py-3 font-semibold;
}
.petugas .skip:focus { transform: none; }
.petugas main:focus { outline: none; }
.petugas :is(button, input, select, summary, [tabindex]) {
  scroll-margin-block: 5rem calc(5.5rem + env(safe-area-inset-bottom));
}
.petugas :is(summary, [tabindex="0"]):focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.petugas :is(header, nav) button:focus-visible,
.petugas :is(th,td) button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -4px;
}
.petugas main :is(input, select) { border-color: #78889b; }
.petugas input::placeholder { color: #52657b; }
.petugas main h2 { @apply text-xl sm:text-2xl font-bold text-[#0b3d66]; }
.petugas main :is(button,summary) { touch-action: manipulation; }
.app-root:has(.petugas) #toast-container {
  bottom: calc(5rem + env(safe-area-inset-bottom));
  right: 1rem;
  max-width: calc(100vw - 2rem);
  pointer-events: none;
}
@media (forced-colors: active) {
  .petugas [aria-pressed="true"], .petugas [aria-current="page"], dialog [aria-pressed="true"] {
    text-decoration: underline;
    border: 2px solid Highlight;
  }
}
</style>
