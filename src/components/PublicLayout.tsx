import { Link, NavLink, Outlet } from 'react-router-dom'
import { isSupabaseConfigured } from '../lib/supabase'

const nav = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'rounded-full bg-neutral-200/70 px-3.5 py-1.5 font-medium text-neutral-900'
    : 'rounded-full px-3.5 py-1.5 text-neutral-500 transition-colors hover:text-neutral-900'

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-neutral-900">
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
          ⚠️ <strong>Supabase belum dikonfigurasi:</strong> Isi <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">VITE_SUPABASE_URL</code> dan <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">VITE_SUPABASE_ANON_KEY</code> di file <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">.env</code> lalu restart Vite.
        </div>
      )}
      <header className="sticky top-0 z-20 bg-[#FAFAFA]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="text-lg font-bold tracking-tighter text-neutral-900">
            omongan dosen.
          </Link>
          <nav className="flex items-center gap-1 text-sm">
            <NavLink to="/" end className={nav}>Beranda</NavLink>
            <NavLink to="/tentang" className={nav}>Tentang</NavLink>
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="py-10 text-sm text-neutral-400">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-5 sm:flex-row">
          <span className="font-semibold tracking-tight text-neutral-600">omongan dosen.</span>
          <span>Catatan dari kelas, untuk kelas.</span>
        </div>
      </footer>
    </div>
  )
}