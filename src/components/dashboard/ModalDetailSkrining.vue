<template>
  <Teleport to="body">
  <dialog ref="dialog" aria-labelledby="judul-detail-modal" @cancel.prevent="$emit('close')"
    @click.self="$emit('close')"
    class="m-auto w-full max-w-2xl max-h-[96dvh] p-0 rounded-2xl bg-white shadow-2xl backdrop:bg-slate-900/60 overflow-y-auto overscroll-contain">
    <div v-if="detail" class="detail-panel flex flex-col">
      <div
        class="px-5 py-4 bg-gradient-to-r from-[#0f4b80] to-[#115989] sm:rounded-t-2xl flex items-start justify-between gap-3 shrink-0"
      >
        <div class="min-w-0 break-words">
          <p
            class="text-blue-100 text-xs font-bold uppercase tracking-widest mb-0.5"
          >
            Detail Hasil Skrining
          </p>
          <h2 id="judul-detail-modal" autofocus tabindex="-1" class="text-white font-bold text-lg leading-tight">
            <span class="sr-only">Detail hasil skrining </span>{{ identitasTerbuka ? detail.nama_lengkap : namaRingkas(detail.nama_lengkap) }}
          </h2>
          <p class="text-blue-200 text-xs font-mono">
            NIK: {{ identitasTerbuka ? detail.nik || "-" : nomorRingkas(detail.nik) }}
          </p>
          <span class="inline-flex mt-2 px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-xs font-bold text-white">
            Skrining ke-{{ detail.skrining_ke || 1 }} dari {{ detail.jumlah_riwayat || 1 }}
          </span>
          <button class="block min-h-11 text-sm text-white underline underline-offset-4"
            @click="identitasTerbuka = !identitasTerbuka">
            {{ identitasTerbuka ? 'Samarkan identitas' : 'Tampilkan identitas' }}
          </button>
        </div>
        <button
          @click="$emit('close')"
          aria-label="Tutup detail"
          class="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white text-white flex items-center justify-center shrink-0 transition-all"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" class="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div role="group" aria-label="Bagian detail" class="grid grid-cols-2 min-[400px]:grid-cols-4 border-b border-slate-100 bg-slate-50 shrink-0">
        <button
          v-for="(t, i) in bagian"
          :key="i"
          :aria-pressed="modalTab === i" aria-controls="isi-detail"
          @click="modalTab = i"
          :class="[
            'flex-1 min-h-11 py-3 text-xs font-bold transition-all border-b-2',
            modalTab === i
              ? 'text-blue-700 border-blue-500 bg-white'
              : 'text-slate-700 border-transparent hover:text-slate-700',
          ]"
        >
          {{ t }}
        </button>
      </div>
      <div id="isi-detail" ref="isi" tabindex="0" role="region" :aria-label="bagian[modalTab]"
        class="overflow-y-auto flex-1 min-h-0 p-3 sm:p-5 break-words focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 focus-visible:-outline-offset-2">
        <!-- TAB 0 -->
        <div v-show="modalTab === 0" class="flex flex-col gap-4">
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                Usia
              </p>
              <p class="text-sm font-bold text-slate-700">
                {{ detail.usia || "-" }} Tahun
              </p>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                Jenis kelamin
              </p>
              <p class="text-sm font-bold text-slate-700">
                {{ ({ L: "Laki-laki", P: "Perempuan" })[detail.jenis_kelamin] || detail.jenis_kelamin || "-" }}
              </p>
            </div>
            <div class="col-span-2 sm:col-span-1 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                Tanggal
              </p>
              <p class="text-sm font-bold text-slate-700">
                {{ formatTanggalID(detail.tanggal_skrining) }}
              </p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-center">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                Alamat
              </p>
              <p
                class="text-sm font-semibold text-slate-700 break-words"
              >
                {{ identitasTerbuka ? detail.alamat || "-" : "Disamarkan" }}
              </p>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-center">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                No HP
              </p>
              <p class="text-sm font-semibold text-slate-700 flex items-center gap-1">
                <span aria-hidden="true" class="material-symbols-outlined text-[14px] text-emerald-700">call</span>
                <span class="min-w-0 break-all">{{ identitasTerbuka ? nomorHP || "-" : nomorRingkas(nomorHP) }}</span>
              </p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                Tempat Skrining
              </p>
              <p
                class="text-sm font-semibold text-slate-700 flex items-center gap-1"
              >
                <span aria-hidden="true"
                  class="material-symbols-outlined text-blue-700 text-[14px]"
                  >location_on</span
                >{{ detail.tempat_skrining || "-" }}
              </p>
            </div>
            <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p class="text-xs font-bold text-slate-700 uppercase mb-1">
                Instrumen
              </p>
              <p class="text-sm font-semibold text-slate-700">
                {{ instrLabelText(detail.instrumen) }}
              </p>
            </div>
          </div>
          <div
            class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2"
          >
            <div>
              <p class="text-xs text-slate-700 mb-1">Skor Total</p>
              <p class="text-4xl font-black text-slate-800">
                {{ detail.skor_total ?? "-" }}
              </p>
            </div>
            <div class="text-right flex flex-col items-end gap-1.5">
              <span
                v-if="detailLengkap"
                :class="[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold border',
                  detailLengkap.badge_cls,
                ]"
              >
                <span aria-hidden="true" class="material-symbols-outlined text-[16px]">{{ detailLengkap.icon }}</span>
                {{ detailLengkap.badge }}
              </span>
              <span
                :class="[
                  'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border',
                  riskBadgeLgCls(selectedRisikoPanduan),
                ]"
                ><span aria-hidden="true" class="material-symbols-outlined text-[14px]">{{
                  riskIconName(selectedRisikoPanduan)
                }}</span
                >{{ namaRisiko[selectedRisikoPanduan] || selectedRisikoPanduan }}</span
              >
            </div>
          </div>
          <!-- Skor Detail: MMYS -->
          <div
            v-if="isMMYS(detail.instrumen)"
            class="grid grid-cols-2 gap-3"
          >
            <div
              class="p-3 rounded-xl bg-sky-50 border border-sky-100 text-center"
            >
              <p class="text-xs font-bold text-sky-700 uppercase mb-1">
                Skala A — Cemas
              </p>
              <p class="text-2xl font-black text-sky-700">
                {{ detail.skor_detail?.skor_A ?? "-"
                }}<span class="text-xs text-sky-700">/3</span>
              </p>
              <span
                :class="mmysHasilCls(detail.skor_detail?.hasil_A)"
                >{{
                  mmysHasilLabel(detail.skor_detail?.hasil_A)
                }}</span
              >
            </div>
            <div
              class="p-3 rounded-xl bg-violet-50 border border-violet-100 text-center"
            >
              <p class="text-xs font-bold text-violet-700 uppercase mb-1">
                Skala B — Depresi
              </p>
              <p class="text-2xl font-black text-violet-700">
                {{ detail.skor_detail?.skor_B ?? "-"
                }}<span class="text-xs text-violet-700">/3</span>
              </p>
              <span
                :class="mmysHasilCls(detail.skor_detail?.hasil_B)"
                >{{
                  mmysHasilLabel(detail.skor_detail?.hasil_B)
                }}</span
              >
            </div>
          </div>
          <!-- Skor Detail: PHQ4 -->
          <div
            v-if="detail.instrumen === 'PHQ4'"
            class="grid grid-cols-2 gap-3"
          >
            <div
              class="p-3 rounded-xl bg-orange-50 border border-orange-100 text-center"
            >
              <p class="text-xs font-bold text-orange-700 uppercase mb-1">
                PHQ-2 — Depresi
              </p>
              <p class="text-2xl font-black text-orange-700">
                {{ detail.skor_detail?.skor_phq2 ?? "-"
                }}<span class="text-xs text-orange-700">/6</span>
              </p>
              <span
                :class="phqHasilCls(detail.skor_detail?.hasil_phq2)"
                >{{
                  phqHasilLabel(detail.skor_detail?.hasil_phq2)
                }}</span
              >
            </div>
            <div
              class="p-3 rounded-xl bg-amber-50 border border-amber-100 text-center"
            >
              <p class="text-xs font-bold text-amber-700 uppercase mb-1">
                GAD-2 — Cemas
              </p>
              <p class="text-2xl font-black text-amber-700">
                {{ detail.skor_detail?.skor_gad2 ?? "-"
                }}<span class="text-xs text-amber-700">/6</span>
              </p>
              <span
                :class="phqHasilCls(detail.skor_detail?.hasil_gad2)"
                >{{
                  phqHasilLabel(detail.skor_detail?.hasil_gad2)
                }}</span
              >
            </div>
          </div>
          <!-- Skor Detail: EPDS -->
          <div
            v-if="detail.instrumen === 'EPDS'"
            class="p-3 rounded-xl bg-slate-50 border border-slate-100"
          >
            <div class="flex items-center justify-between mb-2">
              <p class="text-xs font-bold text-slate-700">Skor Total EPDS</p>
              <span class="text-2xl font-black text-slate-700"
                >{{ detail.skor_total
                }}<span class="text-sm text-slate-700">/30</span></span
              >
            </div>
            <div
              class="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden"
            >
              <div
                :class="epdsBarCls"
                :style="{ width: epdsBarPct + '%' }"
              ></div>
            </div>
            <div
              v-if="detail.skor_detail?.flag_e10"
              class="mt-2 p-2 rounded-lg bg-rose-50 border border-rose-200 flex items-center gap-2"
            >
              <span aria-hidden="true"
                class="material-symbols-outlined text-rose-700 text-[15px]"
                >warning</span
              >
              <p class="text-xs text-rose-700 font-medium">
                Jawaban "Ya, agak sering" pada soal No.10 menunjukkan kemungkinan risiko
                mencelakai diri
              </p>
            </div>
          </div>
          <div class="p-4 rounded-xl bg-blue-50 border border-blue-100">
            <p class="text-xs font-bold text-blue-700 uppercase mb-1">
              Kesimpulan Klinis
            </p>
            <p class="text-sm text-slate-700 leading-relaxed">
              {{ detailKesimpulan }}
            </p>
          </div>
        </div>
        <!-- TAB 1 -->
        <div v-show="modalTab === 1" class="flex flex-col gap-1">
          <p
            v-if="!detailJawaban.length"
            class="text-sm text-slate-700 text-center py-8"
          >
            Data jawaban tidak tersedia.
          </p>
          <div
            v-for="(j, i) in detailJawaban"
            :key="i"
            class="flex gap-3 py-2.5 border-b border-slate-50 last:border-0"
          >
            <span
              class="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-700 shrink-0 mt-0.5"
              >{{ i + 1 }}</span
            >
            <div class="flex-1 min-w-0">
              <p class="text-xs text-slate-700 leading-snug mb-1">
                {{ j.teks }}
              </p>
              <span
                class="inline-block px-2 py-0.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100"
                >{{ j.jawaban }}</span
              >
            </div>
          </div>
        </div>
        <!-- TAB 2 -->
        <div v-show="modalTab === 2" class="flex flex-col gap-2">
          <p
            v-if="!detailRekomendasi.length"
            class="text-sm text-slate-700 text-center py-8"
          >
            Data rekomendasi tidak tersedia.
          </p>
          <div
            v-for="(r, i) in detailRekomendasi"
            :key="i"
            class="flex gap-2.5 p-3 rounded-xl bg-white border border-slate-100"
          >
            <div
              class="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center shrink-0"
            >
              <span class="text-blue-700 font-bold text-xs">{{
                i + 1
              }}</span>
            </div>
            <p class="text-xs text-slate-700 leading-relaxed">{{ r }}</p>
          </div>
        </div>
        <!-- TAB 3: RIWAYAT -->
        <div v-show="modalTab === 3" class="flex flex-col gap-5">
          <p
            v-if="riwayatPasien.length === 0"
            class="text-sm text-slate-700 text-center py-8"
          >
            Belum ada riwayat sebelumnya.
          </p>
          <template v-else>
            <!-- Trend Visualization -->
            <div
              class="p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-2"
            >
              <p
                class="text-xs font-bold text-slate-700 uppercase tracking-widest mb-4"
              >
                Tren Risiko (Terbaru di Bawah)
              </p>
              <div
                class="flex flex-col gap-2 relative pl-2 border-l-2 border-slate-200 ml-2"
              >
                <div
                  v-for="(r, idx) in [...riwayatPasien].reverse()"
                  :key="'trend-' + idx"
                  class="relative"
                >
                  <div
                    class="absolute -left-[14px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-slate-200 border-2 border-white"
                  ></div>
                  <div class="flex items-center gap-3">
                    <p
                      class="text-xs text-slate-700 w-16 shrink-0 font-medium"
                    >
                      {{
                        new Date(r.tanggal_skrining).toLocaleDateString(
                          "id-ID",
                          { month: "short", year: "numeric" },
                        )
                      }}
                    </p>
                    <div
                      class="flex-1 h-3 rounded-full bg-slate-200 overflow-hidden flex"
                    >
                      <div
                        :class="[
                          'h-full transition-all',
                          r.tingkat_risiko === 'High Risk'
                            ? 'bg-red-500 w-[95%]'
                            : r.tingkat_risiko === 'Moderate Risk'
                              ? 'bg-amber-500 w-[60%]'
                              : 'bg-emerald-500 w-[20%]',
                        ]"
                      ></div>
                    </div>
                    <p
                      class="text-xs font-bold w-20 shrink-0 text-right"
                      :class="[
                        r.tingkat_risiko === 'High Risk'
                          ? 'text-red-700'
                          : r.tingkat_risiko === 'Moderate Risk'
                            ? 'text-amber-700'
                            : 'text-emerald-700',
                      ]"
                    >
                      {{ namaRisiko[r.tingkat_risiko] || r.tingkat_risiko || "Normal" }}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- History Detail Cards (Newest First) -->
            <div class="flex flex-col gap-3">
              <p
                class="text-xs font-bold text-slate-700 uppercase tracking-widest px-1"
              >
                Detail Tiap Skrining
              </p>
              <div
                v-for="(r, idx) in riwayatPasien"
                :key="idx"
                class="p-4 rounded-xl border flex flex-col gap-2 transition-all"
                :class="[
                  r.id === detail.id
                    ? 'bg-blue-50/50 border-blue-200 shadow-sm'
                    : 'bg-white border-slate-100 hover:border-slate-300',
                ]"
              >
                <div class="flex items-start justify-between gap-2">
                  <div class="flex-1">
                    <div class="flex items-center flex-wrap gap-2 mb-1">
                      <span
                        class="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md"
                      >
                        {{
                          new Date(r.tanggal_skrining).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )
                        }}
                      </span>
                      <span class="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full">
                        Skrining ke-{{ r.skrining_ke || 1 }}
                      </span>
                      <span
                        v-if="r.id === detail.id"
                        class="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full"
                        >Saat ini dilihat</span
                      >
                    </div>
                    <p class="text-xs text-slate-700 mb-0.5">
                      <span
                        class="bg-slate-100 px-1.5 py-0.5 rounded font-medium text-slate-700 border border-slate-200"
                        >{{ r.instrumen }}</span
                      >
                    </p>
                    <p
                      class="text-xs text-slate-700 leading-tight border-l-2 border-slate-200 pl-2 mt-2"
                    >
                      {{ r.kesimpulan_klinis || hasilPanduanExport(r)?.kesimpulan_klinis || "-" }}
                    </p>
                  </div>
                  <span
                    :class="[
                      'inline-flex shrink-0 items-center px-2 py-1.5 rounded-lg text-xs font-bold',
                      r.tingkat_risiko === 'High Risk'
                        ? 'bg-red-50 text-red-700 border border-red-100'
                        : r.tingkat_risiko === 'Moderate Risk'
                          ? 'bg-amber-50 text-amber-700 border border-amber-100'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-100',
                    ]"
                  >
                    {{ namaRisiko[r.tingkat_risiko] || r.tingkat_risiko || "Normal" }}
                  </span>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
      <div
        class="px-5 py-4 border-t border-slate-100 bg-slate-50 sm:rounded-b-2xl shrink-0 flex gap-3"
      >
        <button
          v-if="selectedRisikoPanduan === 'High Risk' || selectedRisikoPanduan === 'Moderate Risk'"
          @click="$emit('buatRujukan', detail)"
          class="flex-1 min-h-11 py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-700 font-bold text-xs transition-all flex items-center justify-center gap-1.5 hover:bg-red-100 shadow-sm"
        >
          <span aria-hidden="true" class="material-symbols-outlined text-[16px]">description</span>
          Buat Surat Rujukan
        </button>
        <button
          @click="$emit('close')"
          class="flex-1 min-h-11 py-2.5 rounded-xl bg-gradient-to-r from-[#0f4b80] to-[#115989] text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 hover:shadow-lg"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" class="w-[15px] h-[15px] shrink-0" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
          Tutup
        </button>
      </div>
    </div>
  </dialog>
  </Teleport>
</template>

<script setup>
import { namaRisiko } from "@/utils/ringkasanDashboard";
import { namaRingkas, nomorRingkas } from "@/utils/privasiDashboard";
import { ref, computed, watch, nextTick } from "vue";
import { formatTanggalID } from "@/utils/helpers";
import { INSTRUMEN_DATA } from "@/constants/instrumen";
import { hasilPanduanExport, instrLabelText, risikoExport } from "@/utils/badgeHelpers";

const props = defineProps({
  detail: { type: Object, default: null },
  riwayatPasien: { type: Array, default: () => [] },
});

const emit = defineEmits(["close", "buatRujukan"]);

const nomorHP = computed(() => props.detail?.nomor_hp || props.detail?.no_hp || props.detail?.hp);
const identitasTerbuka = ref(false);
const modalTab = ref(0);
const bagian = ["Ringkasan", "Jawaban", "Rekomendasi", "Riwayat"];
const dialog = ref(null);
const isi = ref(null);
watch(modalTab, () => isi.value?.scrollTo(0, 0));
// Elemen yang memicu modal, agar fokus dapat dikembalikan saat ditutup.
let pemicuModal = null;

/** Called by parent to open the modal while passing the trigger element for focus return. */
function open(triggerEl) {
  pemicuModal = triggerEl ?? null;
}

defineExpose({ open });

watch(() => props.detail, async (baru, lama) => {
  identitasTerbuka.value = false;
  modalTab.value = 0;
  if (baru) {
    await nextTick();
    dialog.value?.showModal();
  } else if (lama) {
    dialog.value?.close();
    pemicuModal?.focus?.({ preventScroll: true });
    pemicuModal = null;
  }
});

// ── Computeds ──
const detailLengkap = computed(() => props.detail && hasilPanduanExport(props.detail));

const detailJawaban = computed(() => {
  if (!props.detail) return [];
  const item = props.detail,
    data = INSTRUMEN_DATA[item.instrumen];
  if (!data?.soal || !Array.isArray(item.jawaban) || !item.jawaban.length) return [];
  const jawaban = Array.isArray(item.jawaban) ? item.jawaban : [];
  return data.soal.map((s, i) => {
    const jwb = jawaban[i],
      opsi = s.opsi || data.opsi || [];
    let teks = "-";
    if (jwb != null) {
      if (jwb.optionIndex !== undefined && opsi[jwb.optionIndex]?.label)
        teks = opsi[jwb.optionIndex].label;
      else if (jwb.value !== undefined) {
        const f = opsi.find((o) => String(o.value) === String(jwb.value));
        teks = f
          ? f.label
          : jwb.value == 1
            ? "Ya"
            : jwb.value == 0
              ? "Tidak"
              : String(jwb.value);
      }
    }
    return { teks: s.teks, jawaban: teks };
  });
});

const detailRekomendasi = computed(() => {
  if (!props.detail) return [];
  if (Array.isArray(detailLengkap.value?.rekomendasi_list)) return detailLengkap.value.rekomendasi_list;
  return Array.isArray(props.detail.rekomendasi)
    ? props.detail.rekomendasi
    : [];
});

const detailKesimpulan = computed(() => {
  if (!props.detail) return "-";
  return detailLengkap.value?.kesimpulan_klinis || props.detail.kesimpulan_klinis || "-";
});

const selectedRisikoPanduan = computed(() =>
  props.detail ? risikoExport(props.detail) : "-",
);

// ── Score Detail Helpers ──
function isMMYS(i) {
  return ["MMYS_ANAK", "MMYS_REMAJA"].includes(i);
}
function mmysHasilLabel(h) {
  return { TIDAK_ADA: "Tidak Ada", RINGAN: "Ringan", BERAT: "Berat" }[h] || "-";
}
function mmysHasilCls(h) {
  const m = {
    TIDAK_ADA: "text-emerald-700 bg-emerald-50 border-emerald-200",
    RINGAN: "text-amber-700 bg-amber-50 border-amber-200",
    BERAT: "text-red-700 bg-red-50 border-red-200",
  };
  return (
    "px-2 py-0.5 rounded-full text-xs font-bold border " + (m[h] || "")
  );
}
function phqHasilLabel(h) {
  return h === "GEJALA" ? "Ada Gejala" : "Tidak Ada";
}
function phqHasilCls(h) {
  return (
    "px-2 py-0.5 rounded-full text-xs font-bold border " +
    (h === "GEJALA"
      ? "text-red-700 bg-red-50 border-red-200"
      : "text-emerald-700 bg-emerald-50 border-emerald-200")
  );
}
const epdsBarPct = computed(() =>
  props.detail
    ? Math.round(((props.detail.skor_total || 0) / 30) * 100)
    : 0,
);
const epdsBarCls = computed(() => {
  if (!props.detail) return "";
  const s = props.detail.skor_total;
  return (
    "h-full rounded-full " +
    (s >= 13 ? "bg-red-400" : "bg-emerald-400")
  );
});

function riskBadgeLgCls(r) {
  return (
    {
      "High Risk": "bg-red-50 text-red-700 border-red-200",
      "Moderate Risk": "bg-amber-50 text-amber-700 border-amber-200",
      "Low Risk": "bg-emerald-50 text-emerald-700 border-emerald-200",
    }[r] || "bg-slate-50 text-slate-700 border-slate-200"
  );
}
function riskIconName(r) {
  return (
    {
      "High Risk": "emergency",
      "Moderate Risk": "warning",
      "Low Risk": "check_circle",
    }[r] || "info"
  );
}
</script>

<style scoped>
.detail-panel { height: min(90vh, 46rem); height: min(90dvh, 46rem); }
.detail-panel button:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
@media (max-height: 560px) {
  .detail-panel { height: auto; }
  #isi-detail { overflow: visible; flex: auto; }
}
</style>
