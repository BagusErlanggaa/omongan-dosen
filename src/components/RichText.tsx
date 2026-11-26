import { useEffect, useRef } from 'react'
import { Bold, Italic, List, ListOrdered, Heading2 } from 'lucide-react'

export default function RichText({ value, onChange }: { value: string; onChange: (h: string) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value }, [value])
  const cmd = (c: string, arg?: string) => { ref.current?.focus(); document.execCommand(c, false, arg); onChange(ref.current!.innerHTML) }
  const tools: [typeof Bold, string, string, string?][] = [[Bold, 'Tebal', 'bold'], [Italic, 'Miring', 'italic'], [Heading2, 'Subjudul', 'formatBlock', 'h2'], [List, 'Daftar poin', 'insertUnorderedList'], [ListOrdered, 'Daftar angka', 'insertOrderedList']]
  return (
    <div className="border border-black/25 focus-within:border-black">
      <div className="flex gap-1 border-b border-black/15 p-1">
        {tools.map(([Icon, label, c, arg]) => (
          <button key={label} type="button" title={label} aria-label={label} onMouseDown={e => e.preventDefault()} onClick={() => cmd(c, arg)} className="p-2 hover:bg-black/5"><Icon size={16} /></button>
        ))}
      </div>
      <div ref={ref} contentEditable suppressContentEditableWarning onInput={e => onChange(e.currentTarget.innerHTML)} className="article min-h-[16rem] p-3 text-base leading-7 focus:outline-none" />
    </div>
  )
}