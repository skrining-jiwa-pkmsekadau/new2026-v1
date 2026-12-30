<template>
  <section aria-labelledby="ringkasan" class="space-y-5 text-slate-800">
    <div class="flex flex-wrap gap-3 items-center justify-between">
      <h2 id="ringkasan" class="text-xl sm:text-2xl font-bold text-[#0b3d66]">Ringkasan skrining</h2>
      <span class="text-sm text-slate-600">{{ new Date().toLocaleDateString("id-ID", { dateStyle: "long" }) }}</span>
    </div>
    <p v-if="isLoading && !totalData" role="status">Memuat data skrining…</p>
    <template v-else>
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="grid grid-cols-2 rounded-2xl bg-[#0b3d66] text-white py-6 divide-x divide-white/20">
          <div v-for="c in statCards.slice(0, 2)" :key="c.label" class="px-3 sm:px-6 self-center">
            <h3 class="text-sm font-medium text-blue-100">{{ c.label }}</h3>
            <p class="text-3xl sm:text-4xl font-bold my-2 tabular-nums">{{ c.nilai }}</p>
            <p class="text-xs sm:text-sm text-blue-100">{{ c.sub }}</p>
          </div>
        </div>
        <div class="panel">
          <h3>Risiko per pasien</h3>
          <p class="note">Satu hasil skrining terbaru untuk setiap pasien.</p>
          <div class="grid grid-cols-3 gap-2 mt-4">
            <div v-for="r in risks" :key="r.key" class="border-l-4 pl-2" :class="r.border">
              <p class="text-xs sm:text-sm">{{ r.label }}</p>
              <p class="font-bold text-2xl tabular-nums">{{ r.patients }}</p>
            </div>
          </div>
        </div>
      </div>
      <div class="grid lg:grid-cols-2 gap-4">
        <div class="panel">
          <h3>Risiko per skrining</h3>
          <p class="note">Termasuk skrining ulang. Pilih tingkat risiko untuk melihat datanya.</p>
          <button v-for="r in risks" :key="r.key" :disabled="!r.total"
            @click="$emit('filterRisk', r.key)"
            class="w-full flex items-center gap-2 border-b last:border-0 py-4 text-sm enabled:hover:bg-blue-50 disabled:text-slate-500">
            <span class="w-3 h-3 rounded-full" :class="r.color"></span>
            <span class="mr-auto font-semibold">{{ r.label }}</span>
            <strong>{{ r.total }}</strong>
            <span class="text-slate-600 w-14 text-right">{{ percent(r.total) }}%</span>
            <span aria-hidden="true" class="material-symbols-outlined text-[#0f4b80]">chevron_right</span>
          </button>
        </div>
        <div class="panel">
          <h3>Penggunaan instrumen</h3>
          <p class="note">Dari {{ totalData }} skrining, termasuk skrining ulang.</p>
          <div v-for="(label, key) in instruments" :key="key" class="mt-4">
            <div class="flex justify-between text-sm">
              <span>{{ label }}</span>
              <span><strong>{{ statistikDashboard[key] }}</strong> · {{ percent(statistikDashboard[key]) }}%</span>
            </div>
            <div class="mt-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full bg-[#1972a3] rounded-full" :style="{ width: share(statistikDashboard[key]) + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup>
import { computed } from "vue";

defineEmits(["filterRisk"]);
const props = defineProps({
  statCards: { type: Array, required: true },
  statistikDashboard: { type: Object, required: true },
  totalData: { type: Number, required: true },
  isLoading: { type: Boolean, default: false },
});

const instruments = { mMysAnak: "MMYS Anak", mMysRemaja: "MMYS Remaja", phq4: "PHQ-4", epds: "EPDS" };
const risks = computed(() => [
  { key: "High Risk", label: "Tinggi", color: "bg-red-600", border: "border-red-600", total: props.statistikDashboard.risikoTinggi },
  { key: "Moderate Risk", label: "Sedang", color: "bg-amber-500", border: "border-amber-500", total: props.statistikDashboard.risikoSedang },
  { key: "Low Risk", label: "Rendah", color: "bg-emerald-600", border: "border-emerald-600", total: props.statistikDashboard.risikoRendah },
].map(r => ({ ...r, patients: props.statCards.find(c => c.label === r.key).nilai })));

const share = count => props.totalData ? count / props.totalData * 100 : 0;
const percent = count => Math.round(share(count));
</script>

<style scoped>
.panel { @apply rounded-2xl bg-white border border-slate-200 p-4 sm:p-6; }
h3 { @apply font-bold; }
.note { @apply mt-1 text-sm text-slate-600; }
</style>
