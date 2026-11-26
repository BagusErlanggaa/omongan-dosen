import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'
import RichText from '../../components/RichText'
import { COURSES, LECTURERS } from '../../lib/courses'
import type { Note } from '../../types'

const empty = { course_name: '', lecturer_name: '', meeting_date: new Date().toISOString().slice(0, 10), meeting_number: 1, title: '', summary: '', discussion: '', important_points: '', assignment: '', assignment_deadline: '', announcement: '', attachment_url: '', status: 'draft' as Note['status'] }

export default function NoteForm() {
  const { id } = useParams()
  const { session } = useAuth()
  const go = useNavigate()
  const [f, setF] = useState(empty)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof empty, v: string | number) => setF(p => ({ ...p, [k]: v }))

  useEffect(() => {
    if (!id) return
    supabase.from('notes').select('*').eq('id', id).maybeSingle().then(({ data }) => {
      if (data) setF({ ...empty, ...data, assignment: data.assignment ?? '', assignment_deadline: data.assignment_deadline ?? '', announcement: data.announcement ?? '', attachment_url: data.attachment_url ?? '' })
    })
  }, [id])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!f.discussion.replace(/<[^>]*>/g, '').trim()) return setError('Isi pembahasan dosen belum diisi.')
    setBusy(true); setError('')
    let url = f.attachment_url || null
    if (file) {
      const path = `${session!.user.id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
      const up = await supabase.storage.from('attachments').upload(path, file)
      if (up.error) { setBusy(false); return setError('Gagal mengunggah file. Coba lagi.') }
      url = supabase.storage.from('attachments').getPublicUrl(path).data.publicUrl
    }
    const body = { ...f, meeting_number: Number(f.meeting_number), assignment: f.assignment || null, assignment_deadline: f.assignment_deadline || null, announcement: f.announcement || null, attachment_url: url }
    const res = id ? await supabase.from('notes').update(body).eq('id', id) : await supabase.from('notes').insert({ ...body, created_by: session!.user.id })
    setBusy(false)
    if (res.error) return setError('Gagal menyimpan catatan. Periksa isian lalu coba lagi.')
    go('/admin/catatan')
  }

  const text = (k: keyof typeof empty, label: string, type = 'text', required = true) => (
    <div><label className="label" htmlFor={k}>{label}</label><input id={k} type={type} required={required} value={f[k] as string} onChange={e => set(k, e.target.value)} className="input" /></div>
  )
  const area = (k: keyof typeof empty, label: string, rows = 3, required = false) => (
    <div><label className="label" htmlFor={k}>{label}</label><textarea id={k} rows={rows} required={required} value={f[k] as string} onChange={e => set(k, e.target.value)} className="input" /></div>
  )
  return (
    <form onSubmit={submit} className="max-w-2xl space-y-6">
      <h1 className="font-serif text-4xl font-bold">{id ? 'Edit catatan' : 'Tambah catatan'}</h1>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="course_name">Nama mata kuliah</label>
          <select
            id="course_name"
            required
            value={f.course_name}
            onChange={e => {
              const selectedCourse = e.target.value
              const match = COURSES.find(c => c.course === selectedCourse)
              setF(p => ({ ...p, course_name: selectedCourse, lecturer_name: match ? match.lecturer : p.lecturer_name }))
            }}
            className="input"
          >
            <option value="" disabled>Pilih mata kuliah…</option>
            {f.course_name && !COURSES.some(c => c.course === f.course_name) && (
              <option value={f.course_name}>{f.course_name}</option>
            )}
            {COURSES.map(c => (
              <option key={c.course} value={c.course}>{c.course}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="lecturer_name">Nama dosen</label>
          <select
            id="lecturer_name"
            required
            value={f.lecturer_name}
            onChange={e => set('lecturer_name', e.target.value)}
            className="input"
          >
            <option value="" disabled>Pilih dosen…</option>
            {f.lecturer_name && !LECTURERS.includes(f.lecturer_name) && (
              <option value={f.lecturer_name}>{f.lecturer_name}</option>
            )}
            {LECTURERS.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">{text('meeting_date', 'Tanggal pertemuan', 'date')}{text('meeting_number', 'Pertemuan ke', 'number')}</div>
      {text('title', 'Judul catatan')}
      {area('summary', 'Ringkasan', 2, true)}
      <div><span className="label">Isi pembahasan dosen</span><RichText value={f.discussion} onChange={v => set('discussion', v)} /></div>
      {area('important_points', 'Poin penting (satu poin per baris)', 4, true)}
      {area('assignment', 'Tugas yang diberikan (opsional)')}
      {text('assignment_deadline', 'Deadline tugas (opsional)', 'date', false)}
      {area('announcement', 'Pengumuman tambahan (opsional)')}
      <div>
        <label className="label" htmlFor="file">Foto atau file (opsional)</label>
        <input id="file" type="file" onChange={e => setFile(e.target.files?.[0] ?? null)} className="input" />
        {f.attachment_url && !file && <p className="mt-1 text-sm text-black/60">Sudah ada lampiran. Pilih file baru untuk menggantinya.</p>}
      </div>
      <div><label className="label" htmlFor="status">Status</label>
        <select id="status" value={f.status} onChange={e => set('status', e.target.value)} className="input"><option value="draft">Draft</option><option value="published">Publikasikan</option></select></div>
      {error && <p className="font-medium">{error}</p>}
      <div className="flex gap-3"><button className="btn btn-accent" disabled={busy}>{busy ? 'Menyimpan…' : f.status === 'published' ? 'Publikasikan' : 'Simpan draft'}</button>
        <button type="button" className="btn" onClick={() => go('/admin/catatan')}>Batal</button></div>
    </form>
  )
}