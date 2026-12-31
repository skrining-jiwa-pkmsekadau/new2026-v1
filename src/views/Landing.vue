<script setup>
import { INSTRUMEN_INFO } from "@/constants/instrumen";

const langkah = [
  { icon: "person", judul: "Isi identitas", isi: "Baca persetujuan penggunaan data, lalu lengkapi identitas Anda." },
  { icon: "assignment", judul: "Jawab pertanyaan", isi: "Pilih jawaban yang sesuai dengan keadaan Anda. Anda bisa memeriksanya sebelum mengirim." },
  { icon: "assessment", judul: "Lihat hasil", isi: "Baca ringkasan hasil dan langkah selanjutnya yang disarankan untuk Anda." },
];
</script>

<template>
  <div class="beranda min-h-screen bg-white text-[#113858]">
    <header class="border-b border-slate-200">
      <div class="bingkai flex items-center justify-between gap-2 py-4">
        <div class="flex items-center gap-3">
          <span aria-hidden="true" class="material-symbols-outlined lambang">health_and_safety</span>
          <div>
            <p class="text-xl font-extrabold leading-tight tracking-tight">PIJAR</p>
            <p class="text-xs sm:text-sm font-medium text-slate-600">Puskesmas Sekadau</p>
          </div>
        </div>
        <nav class="flex items-center gap-6 text-sm font-semibold">
          <router-link to="/privasi" class="hidden sm:block hover:underline">Kebijakan privasi</router-link>
          <router-link to="/login" aria-label="Portal Admin" class="flex min-h-[44px] items-center gap-2 rounded-full border border-slate-300 px-3 sm:px-5 hover:bg-slate-50">
            <span aria-hidden="true" class="material-symbols-outlined text-lg">admin_panel_settings</span>
            <span>Petugas</span>
          </router-link>
        </nav>
      </div>
    </header>

    <main class="bingkai">
      <section class="sambutan">
        <div>
          <p class="nama-program">
            <strong>PIJAR</strong>
            <span>Pemeriksaan Indikator Jiwa &amp; Analisa Risiko</span>
          </p>
          <h1>Kenali kondisi <span>kesehatan jiwa Anda</span></h1>
          <p class="mt-4 max-w-md text-base sm:text-lg leading-relaxed text-slate-600">
            Luangkan sekitar 5 menit untuk skrining awal bersama Puskesmas Sekadau.
            Siapkan NIK sebelum mulai.
          </p>
          <router-link to="/consent" aria-label="Mulai Skrining" class="mulai">
            Mulai Skrining
            <span aria-hidden="true" class="material-symbols-outlined">arrow_forward</span>
          </router-link>
          <p class="mt-3 flex items-center gap-2 text-sm text-slate-600">
            <span aria-hidden="true" class="material-symbols-outlined text-lg">schedule</span>
            Formulir tersedia 24 jam
          </p>
        </div>
        <img
          src="/konsultasi-pijar.webp"
          width="1536"
          height="1024"
          fetchpriority="high"
          alt="Ilustrasi petugas kesehatan mendengarkan pasien saat konsultasi"
        />
      </section>

      <section class="border-t border-slate-200 py-7 sm:py-10" aria-labelledby="proses">
        <h2 id="proses" class="text-2xl font-bold tracking-tight">Cara mengikuti skrining</h2>
        <ol class="mt-6 grid gap-6 md:grid-cols-3 md:gap-9">
          <li v-for="item in langkah" :key="item.judul" class="flex gap-4">
            <span aria-hidden="true" class="material-symbols-outlined lambang">{{ item.icon }}</span>
            <div>
              <h3 class="font-bold text-lg">{{ item.judul }}</h3>
              <p class="mt-1 text-slate-600 leading-relaxed">{{ item.isi }}</p>
            </div>
          </li>
        </ol>
      </section>

      <section class="mb-10 divide-y divide-slate-200 border-y border-slate-200">
        <details>
          <summary>Siapa yang dapat mengikuti skrining?</summary>
          <p>Untuk peserta berusia 7 tahun ke atas. Peserta di bawah 18 tahun memerlukan persetujuan orang tua atau wali. Kuesioner dipilih otomatis berdasarkan identitas dan kondisi peserta.</p>
          <ul class="grid sm:grid-cols-2 gap-2 mb-5">
            <li v-for="item in INSTRUMEN_INFO" :key="item.name" class="flex items-center gap-2">
              <span aria-hidden="true" class="material-symbols-outlined text-teal-700">{{ item.icon }}</span>
              {{ item.name }}
            </li>
          </ul>
        </details>
        <details>
          <summary>Kapan saya bisa skrining lagi?</summary>
          <p>Puskesmas mencatat satu hasil per NIK dalam 90 hari. Jika Anda membutuhkan bantuan lebih awal, hubungi petugas Puskesmas.</p>
        </details>
        <details>
          <summary>Bagaimana data saya digunakan?</summary>
          <p>Petugas menggunakan identitas dan jawaban Anda untuk menentukan tindak lanjut.
            <router-link to="/privasi" class="font-bold text-blue-800 underline">Baca kebijakan privasi</router-link>
          </p>
        </details>
      </section>
    </main>

    <footer
      class="relative z-10 w-full py-8 border-t border-slate-200/60 bg-white/60 backdrop-blur-sm"
    >
      <div class="max-w-7xl mx-auto px-6 text-center">
        <p class="text-slate-600 text-sm font-medium">
          © 2026 UPTD Puskesmas Sekadau — Dinas Kesehatan Kabupaten Sekadau,
          Kalimantan Barat
        </p>
        <p class="text-slate-500 text-sm font-semibold mt-2">
          Dikembangkan oleh Banu Prasetya bersama Tim Kesehatan Jiwa Puskesmas
          Sekadau
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.bingkai {
  width: min(1120px, 90%);
  margin-inline: auto;
}
.lambang {
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: #10538a;
  color: white;
}
li .lambang {
  color: #09675f;
  background: #e1f4ee;
}
.sambutan {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  align-items: center;
  gap: 5%;
  padding-block: clamp(2rem, 5vw, 4.5rem);
}
.sambutan img {
  width: 100%;
  height: auto;
  border-radius: 7rem 1.75rem 1.75rem;
}
.nama-program {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  color: #09675f;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.45;
}
.nama-program strong {
  color: #10538a;
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.06em;
}
.nama-program span {
  border-inline-start: 1px solid #94bcb7;
  padding-inline-start: 0.75rem;
  text-wrap: balance;
}
h1 {
  font-family: "Plus Jakarta Sans", sans-serif;
  font-size: clamp(2.6rem, 4.4vw, 3.9rem);
  font-weight: 800;
  line-height: 1.14;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
h1 span { color: #097267; }
.mulai {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 1.75rem;
  margin-top: 1.5rem;
  padding: 1rem 1.6rem;
  border-radius: 1rem;
  font-size: 1.125rem;
  font-weight: 700;
  background: #10538a;
  color: white;
}
.mulai:hover { background: #0a3f6b; }
summary {
  padding-block: 1.15rem;
  cursor: pointer;
  font-weight: 700;
}
details p {
  max-width: 70ch;
  margin-bottom: 1.25rem;
  color: #475569;
  line-height: 1.65;
}
@media (max-width: 767px) {
  .sambutan { grid-template-columns: 1fr; gap: 1.5rem; padding-block: 1.75rem; }
  .sambutan img { border-radius: 3rem 1.25rem 1.25rem; }
  h1 { font-size: clamp(2rem, 8.8vw, 2.8rem); }
  .mulai { width: 100%; margin-top: 1.25rem; }
}
</style>
