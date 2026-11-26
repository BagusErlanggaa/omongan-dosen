import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Note, fmtDate } from '../../types'

export default function NotesList() {
  const [notes, setNotes] = useState<Note[] | null>(null)
  const [error, setError] = useState('')
  const load = () => supabase.from('notes').select('*').order('meeting_date', { ascending: false }).then(({ data }) => setNotes((data as Note[]) ?? []))
  useEffect(() => { load() }, [])
  const del = async (n: Note) => {
    if (!confirm(`Hapus catatan "${n.title}"? Tindakan ini tidak bisa dibatalkan.`)) return
    const { error } = await supabase.from('notes').delete().eq('id', n.id)
    if (error) setError('Gagal menghapus catatan.'); else load()
  }
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black pb-3">
        <h1 className="font-serif text-4xl font-bold">Catatan</h1><Link to="/admin/catatan/baru" className="btn btn-accent">Tambah catatan</Link>
      </div>
      {error && <p className="py-3">{error}</p>}
      {notes?.length === 0 && <p className="py-10 text-black/70">Belum ada catatan.</p>}
      <ul>{notes?.map(n => (
        <li key={n.id} className="flex items-start justify-between gap-4 border-b border-black/15 py-4">
          <div className="min-w-0">
            <p className="font-medium">{n.title}</p>
            <p className="text-sm text-black/60">{n.course_name}, pertemuan {n.meeting_number}, {fmtDate(n.meeting_date)}. <span className={n.status === 'published' ? 'font-semibold' : ''}>{n.status === 'published' ? 'Terbit' : 'Draft'}</span></p>
          </div>
          <div className="flex shrink-0 gap-1">
            <Link to={`/admin/catatan/${n.id}/edit`} aria-label="Edit" className="p-2 hover:bg-black/5"><Pencil size={16} /></Link>
            <button onClick={() => del(n)} aria-label="Hapus" className="p-2 hover:bg-black/5"><Trash2 size={16} /></button>
          </div>
        </li>))}
      </ul>
    </div>
  )
}