<template>
  <section aria-labelledby="judul-tren" class="min-w-0">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 id="judul-tren" class="font-bold">Tren pemeriksaan bulanan</h3>
      <span class="text-sm text-[#0f4b80] font-bold">{{ total }} pemeriksaan</span>
    </div>
    <p class="text-sm mt-1 text-slate-600">Termasuk pemeriksaan ulang. Grafik dimulai dan berakhir pada bulan yang memiliki data.</p>
    <p v-if="total !== tercatat" class="text-sm text-amber-800">{{ total - tercatat }} pemeriksaan tanpa tanggal tidak ditampilkan.</p>
    <template v-if="titik.length">
      <div class="mt-4 flow-root" role="region" aria-label="Jumlah pemeriksaan setiap bulan">
        <div class="relative h-36 sm:h-48 mt-7 mb-12 border-b border-slate-300">
          <div v-for="n in 4" :key="n" class="absolute w-full border-t border-dashed border-slate-200" :style="{bottom: n*25 + '%'}"></div>
          <svg aria-hidden="true" class="absolute w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline :points="garis" fill="none" stroke="#1972a3" stroke-width="3" vector-effect="non-scaling-stroke"/>
          </svg>
          <div v-for="t in titik" :key="t.bulan" class="absolute h-full w-12 -translate-x-1/2 text-center text-xs" :style="{ left:t.x+'%' }">
            <p class="absolute top-full mt-3 w-full text-slate-600">{{ t.bulan }}</p>
            <div class="absolute w-full flex flex-col items-center -mb-1.5" :style="{bottom:t.y+'%'}">
              <strong class="text-[#0b3d66] text-sm bg-white px-1">{{ t.jumlah }}<span class="sr-only"> pemeriksaan</span></strong>
              <span class="rounded-full border-2 border-white bg-[#1972a3] w-3 h-3"></span>
            </div>
          </div>
        </div>
      </div>
      <div v-if="bulan.length > kapasitas" class="flex flex-wrap items-center justify-between text-sm mb-2">
        <button class="h-11 text-blue-800 disabled:text-slate-400" :disabled="awal===0" @click="halaman++">Sebelumnya</button>
        <span aria-live="polite" class="text-xs">{{ awal+1 }}–{{ akhir }} / {{ bulan.length }}</span>
        <button class="h-11 text-blue-800 disabled:text-slate-400" :disabled="halaman===0" @click="halaman--">Berikutnya</button>
      </div>
      <p class="text-sm text-slate-700">{{ catatan }}</p>
    </template>
  </section>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from "vue";
const props = defineProps({ bulan: {type:Array,required:true}, total: Number });
const halaman = ref(0);
const kapasitas = ref(4);
function sesuaikan() {
  kapasitas.value = Math.min(12, Math.max(4, Math.floor((window.innerWidth - 80) / 60)));
}
onMounted(() => {
  sesuaikan();
  window.addEventListener("resize", sesuaikan);
});
onBeforeUnmount(() => window.removeEventListener("resize", sesuaikan));
watch([() => props.bulan, kapasitas], () => { halaman.value = 0; });
const akhir = computed(() => props.bulan.length - halaman.value * kapasitas.value);
const awal = computed(() => Math.max(0, akhir.value - kapasitas.value));
const maksimum = computed(() => Math.max(1, ...props.bulan.map(b => b.jumlah)));
const tercatat = computed(() => props.bulan.reduce((sum,b) => sum+b.jumlah, 0));
const titik = computed(() => {
  const daftar = props.bulan.slice(awal.value,akhir.value);
  return daftar.map((b,i)=>({...b,x:(i+0.5)*100/daftar.length,y:b.jumlah*100/maksimum.value}));
});
const garis = computed(() => titik.value.map(t => t.x+","+(100-t.y)).join(" "));
const catatan = computed(() => {
  if (props.bulan.length < 2) return "Data baru tersedia untuk satu bulan pada periode ini.";
  const max = maksimum.value;
  const puncak = props.bulan.filter(b => b.jumlah === max);
  return puncak.length === 1
    ? `Pemeriksaan terbanyak pada ${puncak[0].bulan}, sebanyak ${max} pemeriksaan.`
    : `Ada ${puncak.length} bulan dengan jumlah tertinggi, masing-masing ${max} pemeriksaan.`;
});
</script>
