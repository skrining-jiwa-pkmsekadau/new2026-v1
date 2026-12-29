import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { PGlite } from '@electric-sql/pglite'
import { INSTRUMEN_DATA } from '@/constants/instrumen'
import { VERSI_KEBIJAKAN } from '@/constants/kebijakanPrivasi'

const sql = name => readFileSync(new URL('../db/' + name, import.meta.url), 'utf8')
let db
let hari
beforeAll(async () => {
  db = new PGlite()
  await db.exec(`
    CREATE ROLE anon;
    CREATE ROLE authenticated;
    CREATE FUNCTION public.cek_riwayat_nik(text) RETURNS boolean LANGUAGE sql AS 'SELECT true';
    CREATE TABLE screenings (
      nama_lengkap text, nik text, tanggal_lahir date, usia int, jenis_kelamin text,
      nomor_hp text, is_hamil_nifas boolean, alamat text, kecamatan text, desa text,
      pendidikan text, pekerjaan text, nama_sekolah text, tanggal_skrining date,
      tempat_skrining text, instrumen text, is_valid boolean, jawaban jsonb, skor_total int,
      skor_detail jsonb, tingkat_risiko text, kesimpulan_klinis text, rekomendasi jsonb,
      consent_at timestamptz, consent_version text, consent_wali boolean, submission_id uuid);
    CREATE UNIQUE INDEX idx_screenings_submission_id ON screenings(submission_id)
      WHERE submission_id IS NOT NULL;`)
  const receipt = sql('09_receipt_skrining.sql')
  await db.exec(receipt.slice(receipt.indexOf('CREATE OR REPLACE FUNCTION'), receipt.indexOf('COMMIT;')))
  await db.exec(sql('11_validasi_skrining.sql'))
  hari = (await db.query("SELECT (now() AT TIME ZONE 'Asia/Pontianak')::date::text AS hari")).rows[0].hari
}, 30000)
beforeEach(async () => {
  await db.exec('RESET ROLE; TRUNCATE screenings, skrining_internal.penerimaan; SET ROLE anon')
})
afterAll(async () => { await db?.close() })

function kiriman(instrumen = 'PHQ4') {
  const umur = { PHQ4: 30, EPDS: 25, MMYS_ANAK: 8, MMYS_REMAJA: 15 }[instrumen]
  const data = INSTRUMEN_DATA[instrumen]
  return {
    submission_id: randomUUID(), nik: '0000000000000001', nama_lengkap: 'Pasien Uji',
    tanggal_lahir: String(Number(hari.slice(0, 4)) - umur) + hari.slice(4),
    usia: 99, tanggal_skrining: '2000-01-01', jenis_kelamin: 'P', is_hamil_nifas: instrumen === 'EPDS',
    nomor_hp: '-', alamat: 'Alamat uji', kecamatan: 'K', desa: 'D', pendidikan: 'SMA',
    pekerjaan: 'Lainnya', tempat_skrining: 'Uji', instrumen, consent_version: VERSI_KEBIJAKAN,
    consent_at: new Date(Date.now() - 60000).toISOString(), consent_wali: umur < 18,
    jawaban: data.soal.map((soal, i) => {
      const opsi = soal.opsi ?? data.opsi
      const optionIndex = i % opsi.length
      return { id: soal.id, value: opsi[optionIndex].value, optionIndex }
    }),
  }
}
async function kirim(p) {
  return (await db.query('SELECT simpan_skrining($1::jsonb) AS receipt', [JSON.stringify(p)])).rows[0].receipt
}
it.each(Object.keys(INSTRUMEN_DATA))('menerima %s dan memakai tanggal serta usia server', async kode => {
  const p = kiriman(kode)
  expect(await kirim(p)).toBe(p.submission_id)
  expect(await kirim(p)).toBe(p.submission_id)
  await db.exec('RESET ROLE')
  const { rows } = await db.query('SELECT tanggal_skrining::text AS tanggal, usia FROM screenings')
  expect(rows).toHaveLength(1)
  expect(rows[0].tanggal).toBe(hari)
  expect(rows[0].usia).not.toBe(99)
})
it.each([
  ['urutan', p => p.jawaban.reverse()], ['jumlah', p => p.jawaban.pop()],
  ['ID', p => { p.jawaban[0].id = 'salah' }], ['rentang', p => { p.jawaban[0].value = 9 }],
  ['tipe', p => { p.jawaban[0].value = '1' }], ['pilihan', p => { p.jawaban[0].optionIndex = 3 }],
  ['versi', p => { p.consent_version = 'lama' }], ['waktu', p => { delete p.consent_at }],
  ['waktu mendatang', p => { p.consent_at = '2999-01-01T00:00:00Z' }],
  ['wali', p => { p.consent_wali = false }], ['NIK', p => { p.nik = 'abc' }],
  ['instrumen', p => { p.instrumen = 'PHQ4' }], ['tanggal', p => { p.tanggal_lahir = 'salah' }],
])('menolak %s yang tidak valid tanpa menulis', async (_, ubah) => {
  const p = kiriman('MMYS_ANAK')
  ubah(p)
  await expect(kirim(p)).rejects.toMatchObject({ code: '22023', message: 'Pengiriman tidak dapat diproses.' })
  await db.exec('RESET ROLE')
  expect((await db.query('SELECT * FROM screenings')).rows).toHaveLength(0)
  expect((await db.query('SELECT * FROM skrining_internal.penerimaan')).rows).toHaveLength(0)
})
it.each([[0, 1], [89, 1], [90, 2]])('jeda %i hari menghasilkan %i skrining dengan receipt publik yang sama bentuknya', async (jarak, jumlah) => {
  const p = kiriman()
  await kirim(p)
  await db.exec('RESET ROLE')
  await db.query('UPDATE screenings SET tanggal_skrining = tanggal_skrining - $1::int', [jarak])
  await db.exec('SET ROLE anon')
  const berikut = { ...p, submission_id: randomUUID() }
  expect(await kirim(berikut)).toBe(berikut.submission_id)
  expect(await kirim(berikut)).toBe(berikut.submission_id)
  await expect(kirim({ ...berikut, nama_lengkap: 'Berbeda' })).rejects.toMatchObject({ code: '22023' })
  await db.exec('RESET ROLE')
  expect((await db.query('SELECT * FROM screenings')).rows).toHaveLength(jumlah)
})
it.each(['anon', 'authenticated'])('peran %s tidak dapat membaca riwayat, receipt atau menjalankan penulis internal', async role => {
  await db.exec('SET ROLE ' + role)
  expect((await db.query("SELECT to_regprocedure('public.cek_riwayat_nik(text)') AS fn")).rows[0].fn).toBeNull()
  await expect(db.query('SELECT * FROM skrining_internal.penerimaan')).rejects.toMatchObject({ code: '42501' })
  await expect(db.query("SELECT skrining_internal.simpan_skrining('{}')")).rejects.toMatchObject({ code: '42501' })
})
