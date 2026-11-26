import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Note, fmtDate } from '../../types'

export default function Dashboard() {
  const [notes, setNotes] = useState<Note[] | null>(null)
  useEffect(() => { supabase.from('notes').select('*').order('created_at', { ascending: false }).then(({ data }) => setNotes((data as Note[]) ?? [])) }, [])
  if (!notes) return <p>Memuat…</p>
  const pub = notes.filter(n => n.status === 'published').length
  return (
    <div>
      <h1 className="font-serif text-4xl font-bold">Dashboard</h1>
      <div className="mt-8 grid grid-cols-2 border border-black/15">
        <div className="border-r border-black/15 p-5"><p className="font-serif text-4xl font-bold">{notes.length}</p><p className="text-sm text-black/60">Seluruh catatan</p></div>
        <div className="p-5"><p className="font-serif text-4xl font-bold">{pub}</p><p className="text-sm text-black/60">Dipublikasikan</p></div>
      </div>
      <div className="mb-2 mt-12 flex items-baseline justify-between border-b border-black pb-2">
        <h2 className="font-serif text-2xl font-semibold">Catatan terbaru</h2><Link to="/admin/catatan/baru" className="btn btn-accent !py-1">Tambah catatan</Link>
      </div>
      {notes.length === 0 && <p className="py-8 text-black/70">Belum ada catatan. Mulai dengan menambahkan catatan pertama.</p>}
      <ul>{notes.slice(0, 5).map(n => (
        <li key={n.id} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-black/15 py-4">
          <Link to={`/admin/catatan/${n.id}/edit`} className="font-medium hover:underline">{n.title}</Link>
          <span className="text-sm text-black/60">{n.course_name}, {fmtDate(n.meeting_date)}, {n.status === 'published' ? 'Terbit' : 'Draft'}</span>
        </li>))}
      </ul>
    </div>
  )
}