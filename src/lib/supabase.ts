import { createClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Cek apakah Supabase sudah dikonfigurasi dengan URL & Key asli
export const isSupabaseConfigured = Boolean(
  rawUrl &&
  rawKey &&
  rawUrl.trim() !== '' &&
  rawKey.trim() !== '' &&
  !rawUrl.includes('xxxx.supabase.co') &&
  !rawUrl.includes('your-project-id')
)

// Fallback URL & Anon Key agar createClient tidak melempar fatal error yang membuat layar blank putih
const supabaseUrl = isSupabaseConfigured ? rawUrl.trim() : 'https://placeholder.supabase.co'
const supabaseAnonKey = isSupabaseConfigured ? rawKey.trim() : 'placeholder-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

