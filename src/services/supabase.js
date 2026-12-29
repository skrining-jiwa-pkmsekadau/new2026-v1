import { pantauSesiPetugas } from './sesiPetugas'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON = import.meta.env.VITE_SUPABASE_ANON

// Bersihkan sesi persisten versi lama pada perangkat bersama.
const storageKey = 'sb-' + new URL(SUPABASE_URL).hostname.split('.')[0] + '-auth-token'
window.localStorage.removeItem(storageKey)

export const db = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    storageKey,
    storage: window.sessionStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
})

const periksaSesi = pantauSesiPetugas(window.sessionStorage, storageKey, () => {
  // Muat ulang untuk menghapus token SDK dan data pasien dari memori.
  window.location.hash = '/login'
  window.location.reload()
})
db.auth.onAuthStateChange(() => periksaSesi())
