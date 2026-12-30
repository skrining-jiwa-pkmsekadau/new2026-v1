<template>
  <Teleport to="body">
    <dialog ref="dialog" :aria-labelledby="'judul-' + type" :aria-describedby="'pesan-' + type"
      @cancel.prevent="handleCancel" @click.self="handleCancel"
      class="m-auto w-[calc(100%-2rem)] max-w-sm max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/60">
      <div>
        <!-- Icon -->
        <div class="pt-6 pb-2 flex justify-center">
          <div
            :class="[
              'w-14 h-14 rounded-full flex items-center justify-center',
              iconBg,
            ]"
          >
            <span aria-hidden="true"
              :class="['material-symbols-outlined text-[28px]', iconColor]"
              >{{ iconName }}</span
            >
          </div>
        </div>
        <!-- Content -->
        <div class="px-6 pb-2 text-center">
          <h2 :id="'judul-' + type" class="text-lg font-bold text-slate-800 mb-1">{{ title }}</h2>
          <p :id="'pesan-' + type" class="text-sm text-slate-700 leading-relaxed">{{ message }}</p>
        </div>
        <!-- Buttons -->
        <div class="px-6 pb-6 pt-4 flex gap-3">
          <button autofocus
            @click="handleCancel"
            class="flex-1 py-3 rounded-xl border-2 border-slate-200 hover:border-slate-300 bg-white text-slate-600 font-semibold text-sm transition-all"
          >
            {{ cancelText }}
          </button>
          <button
            @click="handleConfirm"
            :class="[
              'flex-1 py-3 rounded-xl font-bold text-sm transition-all text-white shadow-md',
              confirmBtnClass,
            ]"
          >
            {{ confirmText }}
          </button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<script setup>
import { computed, ref, watchEffect } from "vue";

const props = defineProps({
  visible: { type: Boolean, default: false },
  type: { type: String, default: "danger" }, // 'danger' | 'warning' | 'info'
  title: { type: String, default: "Konfirmasi" },
  message: { type: String, default: "Apakah Anda yakin?" },
  confirmText: { type: String, default: "Ya, Lanjutkan" },
  cancelText: { type: String, default: "Batal" },
});

const dialog = ref(null);
watchEffect(() => {
  if (props.visible) dialog.value?.showModal();
  else dialog.value?.close();
}, { flush: "post" });

const emit = defineEmits(["confirm", "cancel"]);

const iconName = computed(
  () =>
    ({
      danger: "warning",
      warning: "help",
      info: "info",
    })[props.type] || "warning",
);

const iconBg = computed(
  () =>
    ({
      danger: "bg-red-100",
      warning: "bg-amber-100",
      info: "bg-blue-100",
    })[props.type] || "bg-red-100",
);

const iconColor = computed(
  () =>
    ({
      danger: "text-red-500",
      warning: "text-amber-500",
      info: "text-blue-500",
    })[props.type] || "text-red-500",
);

const confirmBtnClass = computed(
  () =>
    ({
      danger: "bg-red-700 hover:bg-red-800",
      warning: "bg-amber-700 hover:bg-amber-800",
      info: "bg-blue-700 hover:bg-blue-800",
    })[props.type] || "bg-red-700 hover:bg-red-800",
);

function handleConfirm() {
  emit("confirm");
}
function handleCancel() {
  emit("cancel");
}
</script>
