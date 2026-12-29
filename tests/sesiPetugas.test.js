import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { pantauSesiPetugas } from '@/services/sesiPetugas'

let data, storage, keluar
beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', new EventTarget())
  data = new Map([['sesi', 'token-uji']])
  storage = {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  }
  keluar = vi.fn()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
it('aktivitas memperpanjang sesi, refresh token tidak', () => {
  const periksa = pantauSesiPetugas(storage, 'sesi', keluar)
  vi.advanceTimersByTime(10 * 60000)
  window.dispatchEvent(new Event('keydown'))
  vi.advanceTimersByTime(10 * 60000)
  periksa()
  expect(keluar).not.toHaveBeenCalled()
  vi.advanceTimersByTime(5 * 60000)
  expect(keluar).toHaveBeenCalledOnce()
  expect(data.has('sesi')).toBe(false)
})
it('menutup sesi kedaluwarsa saat halaman dimuat kembali', () => {
  data.set('sesi-aktivitas', String(Date.now() - 16 * 60000))
  pantauSesiPetugas(storage, 'sesi', keluar)
  expect(keluar).toHaveBeenCalledOnce()
})
it('formulir anonim tidak diarahkan ke login', () => {
  data.clear()
  pantauSesiPetugas(storage, 'sesi', keluar)
  vi.advanceTimersByTime(60 * 60000)
  expect(keluar).not.toHaveBeenCalled()
})
