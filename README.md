# Omongan Dosen

1. `npm install`
2. Buat proyek di supabase.com, jalankan `supabase/schema.sql` di SQL Editor.
3. Authentication > Users > Add user (email + password), lalu jalankan baris `update public.profiles set role = 'admin' ...` di bagian bawah schema.sql. Matikan "Allow new users to sign up" di Authentication > Sign In / Providers agar tidak ada registrasi publik.
4. Salin `.env.example` ke `.env`, isi URL dan anon key (Project Settings > API). Jangan pernah memakai service role key di frontend.
5. `npm run dev`. Untuk produksi: `npm run build`, deploy folder `dist` (Vercel/Netlify; arahkan semua route ke index.html).
