const BATAS_DIAM = 15 * 60 * 1000

// Jam diperiksa kembali saat tab aktif karena browser dapat menunda timer.
export function pantauSesiPetugas(storage, storageKey, keluar) {
  const kunciWaktu = storageKey + '-aktivitas'
  let timer
  function periksa(adaAktivitas = false) {
    clearTimeout(timer)
    if (!storage.getItem(storageKey)) {
      storage.removeItem(kunciWaktu)
      return
    }

    const sekarang = Date.now()
    let terakhir = Number(storage.getItem(kunciWaktu)) || sekarang
    if (sekarang - terakhir >= BATAS_DIAM) {
      storage.removeItem(storageKey)
      storage.removeItem(kunciWaktu)
      keluar()
      return
    }
    if (adaAktivitas) terakhir = sekarang
    storage.setItem(kunciWaktu, String(terakhir))
    timer = setTimeout(periksa, BATAS_DIAM - (sekarang - terakhir))
  }
  const aktivitas = () => periksa(true)
  const kembali = () => periksa()
  window.addEventListener('pointerdown', aktivitas)
  window.addEventListener('keydown', aktivitas)
  window.addEventListener('scroll', aktivitas, true)
  window.addEventListener('focus', kembali)
  window.addEventListener('pageshow', kembali)
  periksa()
  return periksa
}
