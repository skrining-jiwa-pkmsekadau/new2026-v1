<template>
  <div class="relative flex flex-col min-h-screen bg-[#f4f8fa]">
    <!-- HEADER -->
    <header class="sticky top-0 z-50 bg-[#0f4b80] px-4 py-4 shadow-lg">
      <div class="max-w-2xl mx-auto flex items-center gap-3">
        <button
          class="flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all shrink-0"
          :aria-label="tahap ? 'Kembali ke bagian sebelumnya' : 'Kembali ke beranda'"
          @click="kembali"
        >
          <span class="material-symbols-outlined text-[20px]">arrow_back</span>
        </button>
        <div class="flex-1 min-w-0">
          <h1 class="text-white font-bold text-base leading-tight">
            Formulir Identitas Pasien
          </h1>
          <p class="text-blue-100 text-sm">Bagian {{ tahap + 1 }} dari {{ bagian.length }}</p>
        </div>
      </div>
    </header>

    <main class="flex-1 px-4 py-5 sm:py-8">
      <div class="max-w-2xl mx-auto space-y-4">
        <ol aria-label="Bagian formulir" class="grid grid-cols-3 gap-2">
          <li v-for="(nama, i) in bagian" :key="nama" :aria-current="i === tahap ? 'step' : undefined"
              class="border-t-4 pt-2 text-sm font-semibold"
              :class="i === tahap ? 'border-[#10538a] text-[#10538a]' : i < tahap ? 'border-teal-600 text-teal-800' : 'border-slate-200 text-slate-500'">
            {{ i + 1 }}. {{ nama }}
          </li>
        </ol>
        <!-- Alert 90 Hari -->
        <div v-if="tahap === 0" class="bg-teal-50 border border-teal-100 rounded-xl p-3 flex items-start gap-3">
          <div class="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-blue-600 text-[18px]">info</span>
          </div>
          <div>
            <h3 class="text-sm font-bold text-teal-900 mb-1">Jeda skrining</h3>
            <p class="text-sm text-teal-900 leading-relaxed">
              Puskesmas mencatat <strong>satu hasil per NIK dalam 90 hari</strong>. Jika Anda perlu bantuan lebih awal, hubungi petugas Puskesmas.
            </p>
          </div>
        </div>

        <form ref="formulir" novalidate @submit.prevent="submitIdentitas"
          @focusout="tandaiKolom"
          class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
        >
          <h2 ref="judulBagian" tabindex="-1" class="px-4 sm:px-6 pt-5 text-xl font-bold text-slate-900 outline-none">
            {{ judulBagianPerTahap[tahap] }}
          </h2>
          <section v-show="tahap === 0" data-bagian="0">
            <div class="p-4 sm:p-6 space-y-5">
              <!-- Nama Lengkap -->
              <div>
                <label for="f-nama" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Nama Lengkap <span class="text-red-600">*</span></label
                >
                <input
                  id="f-nama"
                  v-bind="atributKolom('nama')"
                  v-model="form.nama"
                  type="text"
                  placeholder="Nama sesuai identitas"
                  class="warm-input w-full px-4 py-2.5 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none"
                />
                <p v-if="pesan.nama" id="error-nama" class="pesan-error">{{ pesan.nama }}</p>
              </div>

              <!-- NIK -->
              <div>
                <label for="f-nik" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >NIK <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
                  >
                    <span
                      class="material-symbols-outlined text-slate-400 text-[18px]"
                      >badge</span
                    >
                  </span>
                  <input
                    id="f-nik"
                    v-bind="atributKolom('nik')"
                    v-model="form.nik"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    maxlength="16"
                    placeholder="16 digit NIK"
                    class="warm-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none font-mono"
                    @input="onNikInput"
                  />
                </div>
                <p
                  :class="[
                    'text-sm mt-1 ml-1',
                    form.nik.length === 16
                      ? 'text-emerald-700 font-semibold'
                      : 'text-slate-600',
                  ]"
                >
                  {{ form.nik.length }} / 16 digit
                </p>
                <p v-if="pesan.nik" id="error-nik" class="pesan-error">{{ pesan.nik }}</p>
                <div
                  v-if="nikStatus.memeriksa"
                  class="mt-2 flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500"
                  role="status"
                  aria-live="polite"
                >
                  <span
                    aria-hidden="true"
                    class="material-symbols-outlined text-[15px] animate-spin"
                    >progress_activity</span
                  >
                  Memeriksa riwayat...
                </div>

                <div
                  v-else-if="nikStatus.status === 'diblokir'"
                  class="mt-2 p-3 rounded-xl bg-rose-50 border-2 border-rose-200"
                  role="status"
                  aria-live="polite"
                >
                  <div class="flex items-center gap-2 mb-2">
                    <span
                      aria-hidden="true"
                      class="material-symbols-outlined text-rose-500 text-[18px]"
                      >block</span
                    >
                    <p class="text-xs font-bold text-rose-700">
                      Skrining Belum Dapat Dilakukan
                    </p>
                  </div>
                  <p class="text-[11px] text-rose-700 mb-2.5 leading-relaxed">
                    NIK ini belum dapat digunakan untuk skrining ulang karena
                    masih dalam masa jeda 90 hari.<br />
                    Dapat skrining kembali mulai:
                    <span class="font-bold text-rose-900 text-[13px]">{{
                      nikStatus.tanggalBoleh
                    }}</span>
                    <span
                      v-if="nikStatus.sisaHari !== null"
                      class="ml-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]"
                      >sisa {{ nikStatus.sisaHari }} hari</span
                    >
                  </p>
                  <p class="text-[10px] text-rose-500 italic">
                    Skrining hanya dapat dilakukan 1x dalam 90 hari.
                  </p>
                </div>

                <div
                  v-else-if="nikStatus.status === 'boleh_ulang'"
                  class="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-200"
                  role="status"
                  aria-live="polite"
                >
                  <div class="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      class="material-symbols-outlined text-emerald-500 text-[16px]"
                      >check_circle</span
                    >
                    <p class="text-xs font-bold text-emerald-700">
                      NIK dapat digunakan untuk skrining ulang.
                    </p>
                  </div>
                  <p
                    v-if="nikStatus.terisiOtomatis"
                    class="text-[10px] text-emerald-600 mt-1.5 italic"
                  >
                    Data identitas terakhir sudah diisi otomatis. Silakan periksa
                    kembali sebelum lanjut ke kuesioner.
                  </p>
                  <p v-else class="text-[10px] text-emerald-600 mt-1.5 italic">
                    Detail riwayat hanya dapat dilihat oleh admin melalui
                    dashboard.
                  </p>
                </div>

                <div
                  v-else-if="nikStatus.status === 'baru'"
                  class="mt-2 flex items-center gap-2 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700"
                  role="status"
                  aria-live="polite"
                >
                  <span
                    aria-hidden="true"
                    class="material-symbols-outlined text-[15px]"
                    >check_circle</span
                  >
                  NIK dapat digunakan untuk skrining.
                </div>

                <div
                  v-else-if="nikStatus.status === 'gagal'"
                  class="mt-2 flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-500"
                  role="status"
                  aria-live="polite"
                >
                  <span
                    aria-hidden="true"
                    class="material-symbols-outlined text-[15px]"
                    >wifi_off</span
                  >
                  Tidak dapat memeriksa riwayat.
                </div>
              </div>

              <!-- Tanggal Lahir + Usia -->
              <div class="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <div class="min-w-0">
                  <label for="f-tgl-lahir" class="block text-sm font-semibold text-slate-700 mb-1.5"
                    >Tanggal Lahir <span class="text-red-600">*</span></label
                  >
                  <input
                    id="f-tgl-lahir"
                    v-bind="atributKolom('tglLahir')"
                    v-model="form.tglLahir"
                    type="date"
                    :max="hariIni()"
                    class="warm-input w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none"
                  />
                  <p v-if="pesan.tglLahir" id="error-tglLahir" class="pesan-error">{{ pesan.tglLahir }}</p>
                </div>
                <div class="min-w-0">
                  <label class="block text-sm font-semibold text-slate-700 mb-1.5"
                    >Usia</label
                  >
                  <div
                    class="warm-input w-full px-3 py-2.5 rounded-lg text-sm bg-slate-50 flex items-center gap-2 min-h-[48px]"
                  >
                    <span
                      v-if="usia >= 7"
                      class="text-slate-800 text-sm font-bold"
                      >{{ usia }} Tahun</span
                    >
                    <span
                      v-else-if="usia > 0"
                      class="text-red-700 text-sm font-bold"
                      >{{ usia }} Tahun</span
                    >
                    <span v-else class="text-slate-600 text-sm">Otomatis</span>
                  </div>
                </div>
              </div>

              <!-- Jenis Kelamin -->
              <div>
                <fieldset>
                  <legend class="mb-2 text-sm font-semibold text-slate-700">
                    Jenis Kelamin <span class="text-red-600">*</span>
                  </legend>
                  <div class="grid grid-cols-2 gap-2">
                    <label
                      v-for="opsi in [{ label: 'Laki-laki', value: 'L' }, { label: 'Perempuan', value: 'P' }]"
                      :key="opsi.value"
                      class="pilihan"
                    >
                      <input
                        v-model="form.gender"
                        type="radio"
                        name="gender"
                        :value="opsi.value"
                        v-bind="atributKolom('gender')"
                      />
                      {{ opsi.label }}
                    </label>
                  </div>
                  <p v-if="pesan.gender" id="error-gender" class="pesan-error">{{ pesan.gender }}</p>
                </fieldset>
              </div>

              <!-- Nomor HP -->
              <div>
                <label for="f-hp" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Nomor HP <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
                  >
                    <span
                      class="material-symbols-outlined text-slate-400 text-[18px]"
                      >phone</span
                    >
                  </span>
                  <input
                    id="f-hp"
                    v-bind="atributKolom('hp')"
                    v-model="form.hp"
                    type="tel"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    placeholder="Contoh: 08123456789"
                    class="warm-input w-full pl-10 pr-4 py-2.5 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none"
                    @input="form.hp = form.hp.replace(/\D/g, '')"
                  />
                </div>
                <p v-if="pesan.hp" id="error-hp" class="pesan-error">{{ pesan.hp }}</p>
              </div>
            </div>

          </section>
          <section v-show="tahap === 1" data-bagian="1">
            <div class="p-4 sm:p-6 space-y-5">
              <!-- Kecamatan -->
              <div>
                <label for="f-kecamatan" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Kecamatan <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <select
                    id="f-kecamatan"
                    v-bind="atributKolom('kecamatan')"
                    v-model="form.kecamatan"
                    class="warm-input w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none appearance-none pr-10"
                  >
                    <option value="">Pilih Kecamatan</option>
                    <option v-for="kec in kecamatanList" :key="kec" :value="kec">
                      {{ kec }}
                    </option>
                  </select>
                  <span
                    class="absolute inset-y-0 right-3 flex items-center pointer-events-none"
                  >
                    <span
                      class="material-symbols-outlined text-slate-400 text-[18px]"
                      >expand_more</span
                    >
                  </span>
                </div>
                <p v-if="pesan.kecamatan" id="error-kecamatan" class="pesan-error">{{ pesan.kecamatan }}</p>
              </div>

              <!-- Desa -->
              <div>
                <label for="f-desa" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Desa / Kelurahan <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <select
                    id="f-desa"
                    v-bind="atributKolom('desa')"
                    v-model="form.desa"
                    class="warm-input w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none appearance-none pr-10"
                  >
                    <option value="">
                      {{
                        form.kecamatan
                          ? "Pilih desa"
                          : "Pilih kecamatan dulu"
                      }}
                    </option>
                    <option v-for="d in desaList" :key="d" :value="d">
                      {{ d }}
                    </option>
                  </select>
                  <span
                    class="absolute inset-y-0 right-3 flex items-center pointer-events-none"
                  >
                    <span
                      class="material-symbols-outlined text-slate-400 text-[18px]"
                      >expand_more</span
                    >
                  </span>
                </div>
                <p v-if="pesan.desa" id="error-desa" class="pesan-error">{{ pesan.desa }}</p>
              </div>

              <!-- Alamat -->
              <div>
                <label for="f-alamat" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Alamat Lengkap <span class="text-red-600">*</span></label
                >
                <textarea
                  id="f-alamat"
                  v-bind="atributKolom('alamat')"
                  v-model="form.alamat"
                  rows="2"
                  placeholder="Jalan, nomor, RT/RW"
                  class="warm-input w-full px-4 py-2.5 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none resize-none"
                ></textarea>
                <p v-if="pesan.alamat" id="error-alamat" class="pesan-error">{{ pesan.alamat }}</p>
              </div>
            </div>

          </section>
          <section v-show="tahap === 2" data-bagian="2">
            <div class="p-4 sm:p-6 space-y-5">
              <!-- Pendidikan -->
              <div>
                <label for="f-pendidikan" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Pendidikan Terakhir <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]"
                    >school</span
                  >
                  <select
                    id="f-pendidikan"
                    v-bind="atributKolom('pendidikan')"
                    v-model="form.pendidikan"
                    class="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-400 focus:outline-none bg-white text-slate-700 text-sm font-medium appearance-none transition-all"
                  >
                    <option value="">Pilih Pendidikan</option>
                    <option v-for="p in pendidikanOptions" :key="p" :value="p">
                      {{ p }}
                    </option>
                  </select>
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[16px] pointer-events-none"
                    >expand_more</span
                  >
                </div>
                <p v-if="pesan.pendidikan" id="error-pendidikan" class="pesan-error">{{ pesan.pendidikan }}</p>
              </div>

              <!-- Pekerjaan -->
              <div>
                <label for="f-pekerjaan" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Pekerjaan <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]"
                    >work</span
                  >
                  <select
                    id="f-pekerjaan"
                    v-bind="atributKolom('pekerjaan')"
                    v-model="form.pekerjaan"
                    class="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-400 focus:outline-none bg-white text-slate-700 text-sm font-medium appearance-none transition-all"
                  >
                    <option value="">Pilih Pekerjaan</option>
                    <option v-for="p in pekerjaanOptions" :key="p" :value="p">
                      {{ p }}
                    </option>
                  </select>
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[16px] pointer-events-none"
                    >expand_more</span
                  >
                </div>
                <p v-if="pesan.pekerjaan" id="error-pekerjaan" class="pesan-error">{{ pesan.pekerjaan }}</p>
              </div>

              <!-- Nama Sekolah (Kondisional untuk Pelajar) -->
              <div v-if="form.pekerjaan === 'Pelajar'">
                <label for="f-sekolah" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Nama Sekolah <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]"
                    >account_balance</span
                  >
                  <select
                    id="f-sekolah"
                    v-bind="atributKolom('namaSekolah')"
                    v-model="form.namaSekolah"
                    class="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-400 focus:outline-none bg-white text-slate-700 text-sm font-medium appearance-none transition-all"
                  >
                    <option value="">Pilih Sekolah</option>
                    <option v-for="s in namaSekolahOptions" :key="s" :value="s">
                      {{ s }}
                    </option>
                  </select>
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[16px] pointer-events-none"
                    >expand_more</span
                  >
                </div>
                <p v-if="pesan.namaSekolah" id="error-namaSekolah" class="pesan-error">{{ pesan.namaSekolah }}</p>
              </div>

              <!-- Nama Kampus (Kondisional untuk Mahasiswa) -->
              <div v-if="form.pekerjaan === 'Mahasiswa'">
                <label for="f-kampus" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Nama Kampus <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]"
                    >account_balance</span
                  >
                  <select
                    id="f-kampus"
                    v-bind="atributKolom('namaSekolah')"
                    v-model="form.namaSekolah"
                    class="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-400 focus:outline-none bg-white text-slate-700 text-sm font-medium appearance-none transition-all"
                  >
                    <option value="">Pilih Kampus</option>
                    <option v-for="k in namaKampusOptions" :key="k" :value="k">
                      {{ k }}
                    </option>
                  </select>
                  <span
                    class="absolute right-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[16px] pointer-events-none"
                    >expand_more</span
                  >
                </div>
                <p v-if="pesan.namaSekolah" id="error-namaSekolah" class="pesan-error">{{ pesan.namaSekolah }}</p>
              </div>

              <!-- Tempat Skrining -->
              <div>
                <label for="f-tempat" class="block text-sm font-semibold text-slate-700 mb-1.5"
                  >Tempat Skrining <span class="text-red-600">*</span></label
                >
                <div class="relative">
                  <span
                    class="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-400 text-[18px]"
                    >location_on</span
                  >
                  <input
                    id="f-tempat"
                    v-bind="atributKolom('tempatSkrining')"
                    v-model="form.tempatSkrining"
                    type="text"
                    placeholder="Contoh: Puskesmas"
                    class="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-400 focus:outline-none bg-white text-slate-700 text-sm font-medium transition-all placeholder:text-slate-300"
                  />
                </div>
                <p class="text-sm text-slate-600 mt-1 ml-1">
                  Isi sesuai lokasi skrining dilakukan (Puskesmas, Sekolah,
                  Posyandu, Rumah, dll.)
                </p>
                <p v-if="pesan.tempatSkrining" id="error-tempatSkrining" class="pesan-error">{{ pesan.tempatSkrining }}</p>
              </div>
            </div>

            <!-- ── SEKSI 4: HAMIL/NIFAS (KONDISIONAL) ── -->
            <template v-if="showHamilSection">
              <div class="px-4 sm:px-6 py-4 bg-rose-50 border-t border-b border-rose-100">
                <h2
                  class="text-xs font-bold text-rose-500 uppercase tracking-widest flex items-center gap-2"
                >
                  <span
                    class="material-symbols-outlined text-rose-400 text-[16px]"
                    >pregnant_woman</span
                  >
                  Kondisi Kehamilan
                </h2>
              </div>
              <div class="p-4 sm:p-6">
                <fieldset>
                  <legend class="mb-2 text-sm font-semibold text-slate-700">
                    Apakah saat ini sedang hamil atau dalam masa nifas? <span class="text-red-600">*</span>
                  </legend>
                  <div class="grid grid-cols-2 gap-2">
                    <label
                      v-for="opsi in [{ label: 'Ya', value: 'ya' }, { label: 'Tidak', value: 'tidak' }]"
                      :key="opsi.value"
                      class="pilihan"
                    >
                      <input
                        v-model="form.hamil"
                        type="radio"
                        name="hamil"
                        :value="opsi.value"
                        v-bind="atributKolom('hamil')"
                      />
                      {{ opsi.label }}
                    </label>
                  </div>
                  <p v-if="pesan.hamil" id="error-hamil" class="pesan-error">{{ pesan.hamil }}</p>
                </fieldset>
              </div>
            </template>

            <!-- ── PERSETUJUAN ORANG TUA / WALI (usia < 18) ──
                 UU 27/2022: persetujuan bagi anak diberikan oleh orang tua
                 atau wali. Ditempatkan di sini, bukan di gerbang consent,
                 karena usia baru diketahui setelah tanggal lahir diisi.
                 Kuesioner MMYS usia 7-9 tahun bahkan diisi orang tua atau
                 pengasuh (juknis KJ.02.02/B.III/1107/2025 hal. 4). -->
            <template v-if="perluPersetujuanWali">
              <div class="px-4 sm:px-6 py-4 bg-amber-50 border-t border-b border-amber-200">
                <h2
                  class="text-xs font-bold text-amber-700 uppercase tracking-widest flex items-center gap-2"
                >
                  <span
                    aria-hidden="true"
                    class="material-symbols-outlined text-amber-500 text-[16px]"
                    >family_restroom</span
                  >
                  Persetujuan Orang Tua / Wali
                </h2>
              </div>
              <div class="p-4 sm:p-6">
                <p class="text-sm text-slate-700 leading-relaxed mb-3">
                  Usia pasien <strong>{{ usia }} tahun</strong>, di bawah 18 tahun.
                  Persetujuan penggunaan data harus diberikan oleh orang tua atau
                  wali, bukan oleh anak.
                </p>
                <div
                  class="flex items-start gap-3 p-3.5 rounded-xl bg-white border-2 border-amber-200"
                >
                  <input
                    id="setuju-wali"
                    v-bind="atributKolom('wali')"
                    :checked="store.consentWali"
                    type="checkbox"
                    class="mt-0.5 w-5 h-5 shrink-0 rounded border-2 border-slate-300 text-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                    @change="store.setConsentWali($event.target.checked)"
                  />
                  <label
                    for="setuju-wali"
                    class="text-sm text-slate-700 leading-relaxed cursor-pointer"
                  >
                    Saya adalah <strong>orang tua atau wali</strong> dari pasien,
                    dan menyetujui pengumpulan serta penggunaan data anak untuk
                    keperluan skrining kesehatan jiwa dan tindak lanjutnya.
                  </label>
                </div>
                <p v-if="pesan.wali" id="error-wali" class="pesan-error">{{ pesan.wali }}</p>
                <p class="text-sm text-amber-800 mt-2 ml-1 leading-relaxed">
                  Skrining tidak dapat dilanjutkan tanpa persetujuan ini.
                </p>
              </div>
            </template>

            <div class="px-4 sm:px-6 pb-4">
              <!-- Preview Instrumen -->
              <div
                v-if="instrumenPreview && (!showHamilSection || form.hamil)"
                :class="[
                  'p-4 rounded-xl border-2 transition-all',
                  instrumenPreview.bg,
                  instrumenPreview.border,
                ]"
              >
                <div class="flex items-center gap-3">
                  <div
                    class="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0"
                  >
                    <span
                      :class="[
                        'material-symbols-outlined text-[22px]',
                        instrumenPreview.iconColor,
                      ]"
                      >{{ instrumenPreview.icon }}</span
                    >
                  </div>
                  <div>
                    <p
                      class="text-[11px] font-bold uppercase tracking-wide text-slate-600"
                    >
                      Kuesioner Anda
                    </p>
                    <p :class="['font-bold text-sm', instrumenPreview.text]">
                      {{ instrumenPreview.name }}
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </section>

          <div class="flex flex-wrap gap-3 p-4 sm:px-6 border-t border-slate-200">
            <button v-if="tahap > 0" type="button" @click="kembali"
              class="min-h-[48px] rounded-xl border border-slate-300 px-3 font-semibold text-slate-700 hover:bg-slate-50">
              Kembali
            </button>
            <button type="submit" :disabled="store.nikDiblokir"
              class="flex flex-1 min-h-[48px] items-center justify-center gap-1 rounded-xl bg-[#10538a] px-3 py-3 text-white font-bold hover:bg-[#0a3f6b] disabled:bg-slate-400">
              {{ tahap === bagian.length - 1 ? "Ke Kuesioner" : "Lanjutkan" }}
              <span aria-hidden="true" class="material-symbols-outlined hidden min-[360px]:inline-flex text-xl">arrow_forward</span>
            </button>
          </div>
        </form>
      </div>
    </main>

    <!-- FOOTER -->
    <footer
      class="relative z-10 py-6 text-center text-sm text-slate-600 no-print border-t border-slate-100 bg-white/50"
    >
      © 2026 Puskesmas Sekadau. Sistem Skrining Jiwa Terpadu.
    </footer>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import { useSkriningStore } from "@/stores/skriningStore";
import { useToast } from "@/composables/useToast";
import { DATA_WILAYAH } from "@/constants/wilayah";
import { INSTRUMEN_INFO } from "@/constants/instrumen";
import { USIA_PERLU_WALI } from "@/constants/kebijakanPrivasi";
import {
  hitungUsia,
  nentukanInstrumen,
  hariIni,
  formatTanggalID,
} from "@/utils/helpers";
import { db } from "@/services/supabase";

const router = useRouter();
const store = useSkriningStore();
const { showToast } = useToast();

// ── Form Data (reactive, menggantikan getElementById) ──
const form = ref({
  nama: "",
  nik: "",
  tglLahir: "",
  gender: "",
  hp: "",
  kecamatan: "",
  desa: "",
  alamat: "",
  pendidikan: "",
  pekerjaan: "",
  namaSekolah: "",
  tempatSkrining: "",
  hamil: "",
});

const pendidikanOptions = [
  "Tidak Sekolah",
  "SD/Sederajat",
  "SMP/Sederajat",
  "SMA/Sederajat",
  "D3/D4",
  "S1",
  "S2/S3",
];

const pekerjaanOptions = [
  "ASN",
  "Pegawai Honorer",
  "BUMN",
  "TNI",
  "Polri",
  "Karyawan Swasta",
  "Wiraswasta /Pengusaha/ Pedagang",
  "Petani / Nelayan / Peternak",
  "Pekerja Lepas",
  "Pensiunan",
  "Pelajar",
  "Mahasiswa",
  "Ibu Rumah Tangga",
  "Tidak Bekerja",
  "Lainnya",
];


function normalisasiPilihan(value, options, alias = {}) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (options.includes(raw)) return raw;
  const normalized = raw.toLowerCase();
  const aliasValue = alias[normalized];
  if (aliasValue && options.includes(aliasValue)) return aliasValue;
  return options.find((option) => option.toLowerCase() === normalized) || "";
}
const namaSekolahOptions = [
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
  "Lainnya",
];

const namaKampusOptions = [
  "Institute Keling Kumang",
  "Universitas Terbuka",
  "Lainnya",
];

// ── Computed ──
const usia = computed(() => hitungUsia(form.value.tglLahir));
const kecamatanList = computed(() => Object.keys(DATA_WILAYAH));
const desaList = computed(() => DATA_WILAYAH[form.value.kecamatan] || []);
const showHamilSection = computed(
  () => form.value.gender === "P" && usia.value >= 13,
);

/**
 * Pasien di bawah 18 tahun memerlukan persetujuan orang tua atau wali
 * (UU 27/2022). Usia baru dapat dihitung setelah tanggal lahir diisi,
 * karena itu konfirmasinya di sini dan bukan di gerbang consent.
 */
const perluPersetujuanWali = computed(
  () => usia.value > 0 && usia.value < USIA_PERLU_WALI,
);

const instrumenPreview = computed(() => {
  if (!form.value.tglLahir || !form.value.gender) return null;
  const hamil = form.value.hamil === "ya";
  const kode = nentukanInstrumen(usia.value, form.value.gender, hamil);
  return kode ? INSTRUMEN_INFO[kode] : null;
});

const identitasDariRiwayat = ref(false);
let sedangIsiRiwayat = false;

// Reset desa saat kecamatan berubah
watch(
  () => form.value.kecamatan,
  () => {
    if (!sedangIsiRiwayat) form.value.desa = "";
  },
);

// Reset pilihan lama saat jenis pekerjaan berubah
watch(
  () => form.value.pekerjaan,
  () => {
    if (!sedangIsiRiwayat) {
      form.value.namaSekolah = "";
    }
  },
);

// Reset hamil saat gender/usia berubah dan section tersembunyi
watch(showHamilSection, (show) => {
  if (!sedangIsiRiwayat && !show) form.value.hamil = "";
});

function kosongkanIdentitasRiwayat() {
  if (!identitasDariRiwayat.value) return;
  sedangIsiRiwayat = true;
  form.value.nama = "";
  form.value.tglLahir = "";
  form.value.gender = "";
  form.value.hp = "";
  form.value.kecamatan = "";
  form.value.desa = "";
  form.value.alamat = "";
  form.value.pendidikan = "";
  form.value.pekerjaan = "";
  form.value.namaSekolah = "";
  form.value.tempatSkrining = "";
  form.value.hamil = "";
  sedangIsiRiwayat = false;
  identitasDariRiwayat.value = false;
}

async function isiIdentitasDariRiwayat(riwayat, dariAdmin = true) {
  const tanggalLahir = riwayat.tanggal_lahir || "";
  const gender = riwayat.jenis_kelamin || "";
  const usiaRiwayat = hitungUsia(tanggalLahir);
  const pekerjaan = normalisasiPilihan(riwayat.pekerjaan, pekerjaanOptions, {
    pns: "ASN",
    asn: "ASN",
    siswa: "Pelajar",
    pelajar: "Pelajar",
    mahasiswa: "Mahasiswa",
    irt: "Ibu Rumah Tangga",
    ibu_rumah_tangga: "Ibu Rumah Tangga",
  });

  sedangIsiRiwayat = true;
  form.value.nama = riwayat.nama_lengkap || "";
  form.value.tglLahir = tanggalLahir;
  form.value.gender = gender;
  form.value.hp = riwayat.nomor_hp || "";
  form.value.kecamatan = normalisasiPilihan(riwayat.kecamatan, kecamatanList.value);
  form.value.alamat = riwayat.alamat || "";
  form.value.pendidikan = normalisasiPilihan(riwayat.pendidikan, pendidikanOptions);
  form.value.pekerjaan = pekerjaan;
  form.value.tempatSkrining = riwayat.tempat_skrining || "";
  form.value.hamil = gender === "P" && usiaRiwayat >= 13
    ? riwayat.is_hamil_nifas
      ? "ya"
      : "tidak"
    : "";

  await nextTick();
  form.value.desa = normalisasiPilihan(riwayat.desa, desaList.value);
  form.value.namaSekolah = pekerjaan === "Pelajar"
    ? normalisasiPilihan(riwayat.nama_sekolah, namaSekolahOptions)
    : pekerjaan === "Mahasiswa"
      ? normalisasiPilihan(riwayat.nama_sekolah, namaKampusOptions)
      : "";
  sedangIsiRiwayat = false;
  identitasDariRiwayat.value = dariAdmin;
}
// Riwayat dan autofill hanya melalui RPC khusus petugas.
const nikStatus = ref({
  // 'kosong' | 'baru' | 'diblokir' | 'boleh_ulang' | 'gagal'
  status: "kosong",
  memeriksa: false,
  tanggalBoleh: "",
  sisaHari: null,
  terisiOtomatis: false,
});
let nikDebounce = null;

function resetStatusNik() {
  nikStatus.value = {
    status: "kosong",
    memeriksa: false,
    tanggalBoleh: "",
    sisaHari: null,
    terisiOtomatis: false,
  };
  store.nikDiblokir = false;
  store.tanggalBolehSkrining = null;
}

function onNikInput() {
  store.setConsentWali(false);
  form.value.nik = form.value.nik.replace(/\D/g, "");
  clearTimeout(nikDebounce);
  resetStatusNik();
  kosongkanIdentitasRiwayat();
  if (form.value.nik.length !== 16) return;
  const nik = form.value.nik;
  nikDebounce = setTimeout(() => cekRiwayatNIK(nik), 600);
}

/** Selisih hari kalender antara dua tanggal 'YYYY-MM-DD', bebas zona waktu. */
function selisihHariKalender(dariISO, sampaiISO) {
  const [y1, m1, d1] = dariISO.split("-").map(Number);
  const [y2, m2, d2] = sampaiISO.split("-").map(Number);
  return Math.round(
    (Date.UTC(y1, m1 - 1, d1) - Date.UTC(y2, m2 - 1, d2)) / 86400000,
  );
}

let aktif = true;
onBeforeUnmount(() => {
  aktif = false;
  clearTimeout(nikDebounce);
});

async function cekRiwayatNIK(nik) {
  const masihAktif = () => aktif && form.value.nik === nik;
  try {
    const { data: { session } } = await db.auth.getSession();
    if (!session || !masihAktif()) return;
    const { data: admin } = await db.rpc("is_admin");
    if (admin !== true || !masihAktif()) return;
    nikStatus.value.memeriksa = true;
    const { data, error } = await db.rpc("ambil_identitas_nik", { p_nik: nik });
    if (!masihAktif()) return;
    if (error) throw error;

    // Belum pernah diskrining.
    if (!data || data.length === 0) {
      kosongkanIdentitasRiwayat();
      nikStatus.value = {
        status: "baru",
        memeriksa: false,
        tanggalBoleh: "",
        sisaHari: null,
        terisiOtomatis: false,
      };
      return;
    }

    const riwayat = data[0];
    const tglBolehISO = riwayat.tanggal_boleh_skrining_ulang;

    // Keputusan jeda 90 hari berasal dari SERVER, bukan hitungan tanggal
    // di browser. Jam perangkat pasien tidak lagi menentukan siapa yang
    // boleh diskrining.
    if (riwayat.boleh_skrining_ulang === false) {
      if (tahap.value > 0) bukaBagian(0);
      kosongkanIdentitasRiwayat();
      nikStatus.value = {
        status: "diblokir",
        memeriksa: false,
        tanggalBoleh: formatTanggalID(tglBolehISO),
        sisaHari: tglBolehISO
          ? selisihHariKalender(tglBolehISO, hariIni())
          : null,
        terisiOtomatis: false,
      };
      store.nikDiblokir = true;
      store.tanggalBolehSkrining = tglBolehISO;
      return;
    }

    await isiIdentitasDariRiwayat(riwayat);
    if (!masihAktif()) return;
    nikStatus.value = {
      status: "boleh_ulang",
      memeriksa: false,
      tanggalBoleh: "",
      sisaHari: null,
      terisiOtomatis: true,
    };
  } catch {
    if (!masihAktif()) return;
    // Gagal memeriksa: jangan blokir pasien karena gangguan jaringan.
    // Gate 90 hari tetap ditegakkan di server saat penyimpanan.
    nikStatus.value = {
      status: "gagal",
      memeriksa: false,
      tanggalBoleh: "",
      sisaHari: null,
      terisiOtomatis: false,
    };
  }
}

// ── Submit ──
const formulir = ref(null);
const diperiksa = ref({});
const tahap = ref(0);

// Hanya pulihkan formulir dari sesi kuesioner yang sedang dikoreksi.
// Riwayat browser hanya menyimpan penanda navigasi.
if (window.history.state?.editIdentitas && !store.isSaved && store.patientData.nik) {
  form.value.nik = store.patientData.nik;
  isiIdentitasDariRiwayat(store.patientData, false);
  tahap.value = 2;
}

const bagian = ["Data diri", "Alamat", "Lainnya"];
const judulBagianPerTahap = ["Data pribadi", "Alamat tempat tinggal", "Informasi tambahan"];
const judulBagian = ref(null);

async function bukaBagian(index) {
  tahap.value = index;
  await nextTick();
  judulBagian.value.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}

function kembali() {
  if (tahap.value > 0) bukaBagian(tahap.value - 1);
  else router.push("/");
}

const pesan = computed(() => {
  const f = form.value;
  const errors = {};
  if (!f.nama.trim()) errors.nama = "Isi nama lengkap.";
  if (f.nik.length !== 16) {
    errors.nik = f.nik.length > 0 && f.nik.length < 16
      ? `NIK masih kurang ${16 - f.nik.length} digit.`
      : "Isi 16 digit NIK.";
  }
  if (!f.tglLahir) errors.tglLahir = "Isi tanggal lahir.";
  else if (usia.value < 7) errors.tglLahir = "Usia minimal untuk skrining adalah 7 tahun.";
  if (!f.gender) errors.gender = "Pilih jenis kelamin.";
  if (!f.hp.trim()) errors.hp = "Isi nomor HP.";
  if (!f.kecamatan) errors.kecamatan = "Pilih kecamatan.";
  if (!f.desa) errors.desa = "Pilih desa atau kelurahan.";
  if (!f.alamat.trim()) errors.alamat = "Isi alamat lengkap.";
  if (!f.pendidikan) errors.pendidikan = "Pilih pendidikan terakhir.";
  if (!f.pekerjaan.trim()) errors.pekerjaan = "Pilih pekerjaan.";
  if (!f.namaSekolah.trim()) {
    if (f.pekerjaan === "Pelajar") errors.namaSekolah = "Pilih sekolah.";
    if (f.pekerjaan === "Mahasiswa") errors.namaSekolah = "Pilih kampus.";
  }
  if (!f.tempatSkrining.trim()) errors.tempatSkrining = "Isi tempat skrining.";
  if (showHamilSection.value && !f.hamil) errors.hamil = "Pilih status kehamilan atau nifas.";
  if (perluPersetujuanWali.value && !store.consentWali) {
    errors.wali = "Persetujuan orang tua atau wali diperlukan.";
  }

  return Object.fromEntries(Object.entries(errors).filter(([key]) => diperiksa.value[key]));
});

function atributKolom(key) {
  return {
    required: true,
    "data-kolom": key,
    "aria-invalid": Boolean(pesan.value[key]),
    "aria-describedby": pesan.value[key] ? `error-${key}` : undefined,
  };
}

function tandaiKolom(event) {
  const key = event.target.dataset.kolom;
  if (key && event.relatedTarget?.dataset.kolom !== key) diperiksa.value[key] = true;
}

async function submitIdentitas() {
  if (nikStatus.value.memeriksa)
    return showToast("Sedang memeriksa riwayat NIK, mohon tunggu...", "warning");

  // Periksa ulang bagian sebelumnya bila data berubah sesudah autofill.
  for (const panel of formulir.value.querySelectorAll("[data-bagian]")) {
    const index = Number(panel.dataset.bagian);
    if (index > tahap.value) break;
    const kolom = Array.from(panel.querySelectorAll("[data-kolom]"));
    for (const input of kolom) diperiksa.value[input.dataset.kolom] = true;
    const pertama = kolom.find(input => pesan.value[input.dataset.kolom]);
    if (pertama) {
      tahap.value = index;
      await nextTick();
      pertama.focus({ preventScroll: true });
      pertama.scrollIntoView({ block: "center" });
      return;
    }
  }

  if (store.nikDiblokir) {
    // tanggalBolehSkrining kini string 'YYYY-MM-DD' dari server,
    // bukan objek Date. formatTanggalID menerima string ISO.
    const tglBoleh = store.tanggalBolehSkrining
      ? formatTanggalID(store.tanggalBolehSkrining)
      : "-";
    showToast(
      `Skrining belum dapat dilakukan. Jadwal berikutnya: ${tglBoleh}`,
      "error",
    );
    return;
  }

  if (tahap.value < bagian.length - 1) {
    await bukaBagian(tahap.value + 1);
    return;
  }

  const f = form.value;
  const hamilNifas = showHamilSection.value && f.hamil === "ya";
  const instr = nentukanInstrumen(usia.value, f.gender, hamilNifas);
  if (!instr)
    return showToast(
      "Usia tidak memenuhi syarat skrining (min. 7 tahun).",
      "error",
    );

  store.setPatientData({
    nama_lengkap: f.nama.trim(),
    nik: f.nik,
    tanggal_lahir: f.tglLahir,
    usia: usia.value,
    jenis_kelamin: f.gender,
    nomor_hp: f.hp.trim(),
    is_hamil_nifas: hamilNifas,
    kecamatan: f.kecamatan,
    desa: f.desa,
    alamat: f.alamat.trim(),
    pendidikan: f.pendidikan,
    pekerjaan: f.pekerjaan.trim(),
    nama_sekolah: f.namaSekolah.trim() || null,
    tanggal_skrining: hariIni(),
    tempat_skrining: f.tempatSkrining.trim(),
  });
  store.setInstrumen(instr);
  store.currentQuestion = 0;
  store.answers = [];
  store.sudahSetujuJujur = false;

  router.push("/kuesioner");
}
</script>

<style scoped>
form :is(input[type="text"], input[type="tel"], input[type="date"], select, textarea) {
  font-size: 1rem;
  min-height: 48px;
  min-width: 0;
  border: 1px solid #8494a7;
  border-radius: 0.75rem;
}
form select[data-kolom] { padding-right: 2.25rem; }
form [data-kolom]::placeholder { color: #64748b; }
.pilihan {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 48px;
  border: 1px solid #8494a7;
  border-radius: 0.75rem;
  color: #334155;
  cursor: pointer;
}
.pilihan:has(:checked) {
  background: #eff6ff;
  border-color: #1d4ed8;
  color: #1e40af;
}
form [data-kolom][aria-invalid="true"], .pilihan:has([aria-invalid="true"]) {
  border-color: #b91c1c;
}
form [data-kolom]:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
.pesan-error {
  margin-top: 0.375rem;
  color: #b91c1c;
  font-size: 0.875rem;
}
@media (max-width: 359px) {
  .pilihan { font-size: 0.875rem; gap: 0.25rem; }
  #f-tgl-lahir { padding-inline: 0.25rem; }
  form select[data-kolom] { padding-right: 1.75rem; }
}
</style>
