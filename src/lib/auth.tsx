import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from './supabase'

interface Ctx { session: Session | null; isAdmin: boolean; loading: boolean; authError?: string }
const AuthCtx = createContext<Ctx>({ session: null, isAdmin: false, loading: true })
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Ctx>({ session: null, isAdmin: false, loading: true })
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState({ session: null, isAdmin: false, loading: false })
      return
    }

    const check = async (s: Session | null) => {
      if (!s) return setState({ session: null, isAdmin: false, loading: false })
      try {
        const { data, error } = await supabase.from('profiles').select('role').eq('id', s.user.id).maybeSingle()
        if (error) {
          setState({ session: s, isAdmin: false, loading: false, authError: error.message })
        } else {
          setState({ session: s, isAdmin: data?.role === 'admin', loading: false })
        }
      } catch (err) {
        setState({ session: s, isAdmin: false, loading: false, authError: err instanceof Error ? err.message : 'Gagal membaca profil' })
      }
    }

    supabase.auth.getSession()
      .then(({ data }) => check(data?.session ?? null))
      .catch(() => setState({ session: null, isAdmin: false, loading: false }))

    try {
      const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setTimeout(() => check(s), 0) })
      return () => sub?.subscription?.unsubscribe()
    } catch {
      // ignore
    }
  }, [])
  return <AuthCtx.Provider value={state}>{children}</AuthCtx.Provider>
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, isAdmin, loading } = useAuth()
  if (loading) return <p className="p-8">Memuat…</p>
  if (!session || !isAdmin) return <Navigate to="/admin/login" replace />
  return <>{children}</>
}
