import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { AuthProvider, RequireAdmin } from './lib/auth'
import PublicLayout from './components/PublicLayout'
import Home from './pages/Home'

const NoteDetail = lazy(() => import('./pages/NoteDetail'))
const About = lazy(() => import('./pages/About'))
const Login = lazy(() => import('./pages/admin/Login'))
const AdminLayout = lazy(() => import('./components/AdminLayout'))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const NotesList = lazy(() => import('./pages/admin/NotesList'))
const NoteForm = lazy(() => import('./pages/admin/NoteForm'))

const PageFallback = () => (
  <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-black/50">Memuat…</div>
)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/catatan/:id" element={<NoteDetail />} />
              <Route path="/tentang" element={<About />} />
            </Route>
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
              <Route index element={<Dashboard />} />
              <Route path="catatan" element={<NotesList />} />
              <Route path="catatan/baru" element={<NoteForm />} />
              <Route path="catatan/:id/edit" element={<NoteForm />} />
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
