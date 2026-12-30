<template>
  <nav aria-label="Menu petugas" class="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom)]">
    <div class="grid grid-cols-4 max-w-3xl mx-auto p-1">
      <button
        v-for="m in menuItems"
        :key="m.key"
        :aria-current="activeView === m.key ? 'page' : undefined"
        :aria-label="m.label"
        @click="$emit('update:activeView', m.key)"
        class="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 h-14 rounded-xl font-semibold text-xs sm:text-sm"
        :class="activeView === m.key ? 'bg-[#0f4b80] text-white' : 'text-slate-600 hover:bg-slate-50'"
      >
        <span aria-hidden="true" class="material-symbols-outlined">{{ m.icon }}</span>
        <span class="sm:hidden">{{ m.key === 'data' ? 'Data' : m.label }}</span>
        <span class="hidden sm:inline">{{ m.label }}</span>
        <span v-if="m.badge" class="hidden sm:inline text-xs bg-slate-100 text-[#0b3d66] rounded-full px-2">{{ m.badge }}</span>
      </button>
    </div>
  </nav>
</template>

<script setup>
defineProps({
  menuItems: { type: Array, required: true },
  activeView: { type: String, required: true },
});

defineEmits(["update:activeView"]);
</script>
