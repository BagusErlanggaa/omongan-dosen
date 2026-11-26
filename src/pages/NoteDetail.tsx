import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { ArrowLeft, Paperclip } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Note, fmtDate } from '../types'

export default function NoteDetail() {
  const { id } = useParams()
  const [n, setN] = useState<Note | null>(null)
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading')
  useEffect(() => {
    supabase.from('notes').select('*').eq('id', id).eq('status', 'published').maybeSingle()
      .then(({ data }) => { if (data) { setN(data as Note); setState('ok') } else setState('missing') })
  }, [id])

  if (state === 'loading') return <div className="mx-auto max-w-2xl px-5 py-20 text-sm text-black/50">Memuat catatan…</div>
  if (!n) return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <p className="text-3xl font-bold tracking-tighter">Catatan tidak ditemukan.</p>
      <p className="mt-2 text-black/65">Catatan ini mungkin sudah dihapus atau belum dipublikasikan.</p>
      <Link to="/" className="btn mt-6">Kembali ke beranda</Link>
    </div>
  )

  const points = n.important_points.split('\n').map(s => s.trim()).filter(Boolean)
  const isImg = n.attachment_url && /\.(png|jpe?g|gif|webp)$/i.test(n.attachment_url.split('?')[0])
  return (
    <article className="mx-auto max-w-2xl px-5 py-10 md:py-16">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 transition-colors hover:text-neutral-900">
        <ArrowLeft size={16} />
        Kembali ke beranda
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-medium">
        <span className="rounded-md bg-neutral-900 px-2.5 py-1 text-white">{n.course_name}</span>
        <span className="rounded-md bg-neutral-100 px-2.5 py-1 text-neutral-600">Pertemuan {n.meeting_number}</span>
      </div>

      <h1 className="mt-4 text-3xl font-bold leading-[1.08] tracking-tighter text-neutral-900 md:text-5xl">{n.title}</h1>
      <p className="mt-3 text-sm text-neutral-500">{n.lecturer_name} · {fmtDate(n.meeting_date)}</p>
      <p className="mt-6 rounded-2xl bg-neutral-100/80 p-5 text-base font-medium leading-relaxed text-neutral-800 md:text-lg">{n.summary}</p>

      <h2 className="mb-4 mt-10 text-xl font-bold tracking-tight text-neutral-900 md:text-2xl">Yang disampaikan dosen</h2>
      <div className="article" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(n.discussion) }} />

      <h2 className="mb-4 mt-10 text-xl font-bold tracking-tight text-neutral-900 md:text-2xl">Poin penting</h2>
      <ul className="article list-disc pl-6">{points.map((p, i) => <li key={i}>{p}</li>)}</ul>

      {n.assignment && (
        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold tracking-tight text-neutral-900">Tugas</h2>
            {n.assignment_deadline && (
              <span className="rounded-full bg-neutral-900 px-3 py-1 text-xs font-medium text-white">
                Deadline: {fmtDate(n.assignment_deadline)}
              </span>
            )}
          </div>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-neutral-600">{n.assignment}</p>
        </section>
      )}

      {n.announcement && (
        <section className="mt-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/[0.04]">
          <h2 className="text-lg font-bold tracking-tight text-neutral-900">Pengumuman</h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-neutral-600">{n.announcement}</p>
        </section>
      )}

      {n.attachment_url && (
        <>
          <h2 className="mb-4 mt-10 text-xl font-bold tracking-tight text-neutral-900 md:text-2xl">Lampiran</h2>
          {isImg ? (
            <img src={n.attachment_url} alt={`Lampiran ${n.title}`} loading="lazy" className="max-w-full rounded-2xl shadow-sm" />
          ) : (
            <a href={n.attachment_url} target="_blank" rel="noreferrer" className="btn"><Paperclip size={16} />Buka lampiran</a>
          )}
        </>
      )}
    </article>
  )
}