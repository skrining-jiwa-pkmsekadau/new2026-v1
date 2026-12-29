<template>
  <dialog
    ref="dialog"
    aria-labelledby="judul-pernyataan"
    class="m-auto w-[calc(100%-2rem)] max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/60"
    @cancel.prevent
  >
    <div class="p-5 sm:p-6">
      <h2 id="judul-pernyataan" tabindex="-1" autofocus class="text-xl font-bold text-slate-900">
        Sebelum mengisi kuesioner
      </h2>
      <p class="mt-3 text-base leading-relaxed text-slate-700">
        Jawablah dengan jujur sesuai keadaan yang Anda rasakan.
        Tidak ada jawaban benar atau salah.
      </p>
      <p class="mt-3 text-sm leading-relaxed text-slate-700">
        Puskesmas mencatat satu hasil per NIK dalam 90 hari.
        Petugas menjaga kerahasiaan jawaban Anda.
      </p>
      <label class="my-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-300 bg-slate-50 p-4">
        <input v-model="checked" type="checkbox" class="mt-1 h-5 w-5 shrink-0 rounded" />
        <span class="text-base leading-relaxed text-slate-800">
          Saya memahami pernyataan di atas dan bersedia menjawab dengan jujur.
        </span>
      </label>
      <button
        :disabled="!checked"
        class="w-full rounded-xl bg-[#0f4b80] px-3 py-3.5 text-base font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600"
        @click="onConfirm"
      >
        Mulai Kuesioner
      </button>
    </div>
  </dialog>
</template>

<script setup>
import { ref, watchEffect } from "vue";

const props = defineProps({
  visible: { type: Boolean, default: false },
});

const emit = defineEmits(["confirm"]);

const checked = ref(false);
const dialog = ref(null);

watchEffect(() => {
  if (props.visible) dialog.value?.showModal();
  else dialog.value?.close();
}, { flush: "post" });

function onConfirm() {
  if (!checked.value) return;
  emit("confirm");
}
</script>
