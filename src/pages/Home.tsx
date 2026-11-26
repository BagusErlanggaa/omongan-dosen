import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { Note, fmtDate, stripHtml } from '../types'

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [course, setCourse] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }
    supabase
      .from('notes')
      .select('*')
      .eq('status', 'published')
      .order('meeting_date', { ascending: false })
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(`Catatan gagal dimuat: ${error.message}`)
        else setNotes((data as Note[]) ?? [])
        setLoading(false)
      })
  }, [])

  const courses = useMemo(() => [...new Set(notes.map(n => n.course_name))].sort(), [notes])
  const shown = useMemo(() => {
    const k = q.trim().toLowerCase()
    return notes.filter(
      n =>
        (!course || n.course_name === course) &&
        (!k ||
          [n.title, n.course_name, n.lecturer_name, stripHtml(n.discussion)].some(t =>
            t.toLowerCase().includes(k)
          ))
    )
  }, [notes, q, course])

  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="pb-10 pt-8 md:pb-14 md:pt-12">
        <h1 className="max-w-4xl text-4xl font-bold leading-[1.06] tracking-tighter sm:text-5xl md:text-7xl">
          Catat apa yang dosen bilang, jangan sampai lupa.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-black/65 md:text-lg">
          Semua informasi perkuliahan, tugas, pengumuman, dan hal penting dari dosen tersimpan rapi di satu tempat.
        </p>
        <div className="relative mt-6 max-w-2xl">
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Cari mata kuliah, dosen, atau isi catatan..."
            aria-label="Cari catatan"
            className="w-full rounded-2xl bg-white py-3.5 pl-11 pr-10 text-base text-neutral-900 shadow-[0_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05] placeholder:text-neutral-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-neutral-900/15 focus:shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </section>

      <section className="pb-24">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-neutral-900 md:text-2xl">
              {q || course ? 'Hasil pencarian' : 'Catatan terbaru'}
            </h2>
            {!loading && !error && notes.length > 0 && (
              <span className="text-xs font-medium text-neutral-400">{shown.length} catatan</span>
            )}
          </div>
          {courses.length > 0 && (
            <select
              value={course}
              onChange={e => setCourse(e.target.value)}
              aria-label="Filter mata kuliah"
              className="rounded-full bg-white px-4 py-2 text-sm font-medium text-neutral-700 shadow-sm ring-1 ring-black/[0.06] focus:outline-none focus:ring-2 focus:ring-neutral-900/15"
            >
              <option value="">Semua mata kuliah</option>
              {courses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="grid animate-pulse gap-3 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/[0.04] md:grid-cols-[11rem_1fr] md:gap-8">
                <div className="space-y-2">
                  <div className="h-4 w-24 rounded bg-neutral-200" />
                  <div className="h-5 w-20 rounded-md bg-neutral-100" />
                </div>
                <div className="space-y-2.5">
                  <div className="h-6 w-3/4 rounded bg-neutral-200" />
                  <div className="h-4 w-48 rounded bg-neutral-100" />
                  <div className="h-4 w-full max-w-xl rounded bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="my-6 rounded-2xl bg-white p-6 text-sm text-neutral-700 shadow-sm ring-1 ring-black/[0.05]">
            {error}
          </div>
        )}

        {!loading && !error && notes.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-black/[0.04]">
            <p className="text-xl font-bold tracking-tight">
              {!isSupabaseConfigured ? 'Supabase belum dihubungkan.' : 'Belum ada catatan.'}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-neutral-500">
              {!isSupabaseConfigured
                ? 'Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env untuk mulai menggunakan aplikasi.'
                : 'Catatan akan muncul di sini setelah admin mempublikasikannya. Cek lagi setelah kuliah berikutnya.'}
            </p>
          </div>
        )}

        {!loading && notes.length > 0 && shown.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-black/[0.04]">
            <p className="text-xl font-bold tracking-tight">Tidak ada yang cocok.</p>
            <p className="mt-2 text-sm text-neutral-500">Coba kata kunci lain atau pilih “Semua mata kuliah”.</p>
          </div>
        )}

        <ul className="space-y-3">
          {shown.map(n => (
            <li key={n.id}>
              <Link
                to={`/catatan/${n.id}`}
                className="group grid gap-3 rounded-2xl bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] transition-all hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] md:grid-cols-[11rem_1fr] md:gap-8 md:p-6"
              >
                <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-start md:gap-1.5">
                  <span className="text-sm font-medium text-neutral-500">{fmtDate(n.meeting_date)}</span>
                  <span className="inline-block rounded-md bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
                    Pertemuan {n.meeting_number}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold leading-snug tracking-tight text-neutral-900 md:text-xl">
                      {n.title}
                    </h3>
                    <ArrowUpRight
                      size={18}
                      className="mt-0.5 shrink-0 text-neutral-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neutral-900"
                    />
                  </div>
                  <p className="mt-1 text-sm text-neutral-500">
                    <span className="font-semibold text-neutral-800">{n.course_name}</span> · {n.lecturer_name}
                  </p>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 md:text-base">{n.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}