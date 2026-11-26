import { FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/auth'

export default function Login() {
  const { session, isAdmin, loading } = useAuth()
  const go = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { if (!loading && isAdmin) go('/admin', { replace: true }) }, [loading, isAdmin, go])

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError('Email atau password salah.')
    setBusy(false)
  }
  return (
    <div className="mx-auto max-w-sm px-5 py-20">
      <Link to="/" className="text-xl font-bold tracking-tight">omongan dosen.</Link>
      <h1 className="mb-8 mt-10 font-serif text-3xl font-bold">Login admin</h1>
      <form onSubmit={submit} className="space-y-5">
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="input" autoComplete="email" /></div>
        <div><label className="label" htmlFor="pw">Password</label><input id="pw" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="input" autoComplete="current-password" /></div>
        {error && <p className="text-sm">{error}</p>}
        {session && !loading && !isAdmin && <p className="text-sm">Akun ini bukan admin.</p>}
        <button className="btn btn-accent w-full" disabled={busy}>{busy ? 'Masuk…' : 'Masuk'}</button>
      </form>
    </div>
  )
}