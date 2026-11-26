import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { supabase } from '../lib/supabase'
const nav = ({ isActive }: { isActive: boolean }) => (isActive ? 'font-semibold underline underline-offset-8' : 'hover:underline')
export default function AdminLayout() {
  const go = useNavigate()
  const logout = async () => { await supabase.auth.signOut(); go('/admin/login') }
  return (
    <div className="min-h-screen">
      <header className="border-b border-black/15">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4">
          <span className="font-serif text-xl font-bold">Admin</span>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <NavLink to="/admin" end className={nav}>Dashboard</NavLink>
            <NavLink to="/admin/catatan" end className={nav}>Catatan</NavLink>
            <NavLink to="/admin/catatan/baru" className={nav}>Tambah Catatan</NavLink>
            <NavLink to="/" className="text-black/60 hover:underline">Lihat situs</NavLink>
            <button onClick={logout} className="inline-flex items-center gap-1 hover:underline"><LogOut size={14} />Logout</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10"><Outlet /></main>
    </div>
  )
}