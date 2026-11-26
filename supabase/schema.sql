-- Jalankan di Supabase > SQL Editor

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, role) values (new.id, new.email, 'user');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  course_name text not null,
  lecturer_name text not null,
  meeting_date date not null,
  meeting_number integer not null,
  title text not null,
  summary text not null,
  discussion text not null,
  important_points text not null,
  assignment text,
  assignment_deadline date,
  announcement text,
  attachment_url text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid not null references auth.users(id)
);
create index notes_status_date on public.notes (status, meeting_date desc);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger notes_touch before update on public.notes
  for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.notes enable row level security;

-- Hak akses dasar schema & tabel untuk role anon dan authenticated (tetap difilter oleh RLS)
grant usage on schema public to anon, authenticated;
grant select on public.profiles to authenticated;
grant select on public.notes to anon, authenticated;
grant insert, update, delete on public.notes to authenticated;

-- profiles: pengguna hanya boleh membaca barisnya sendiri. Tidak ada policy insert/update/delete,
-- jadi role tidak bisa diubah dari frontend.
create policy "baca profil sendiri" on public.profiles for select using (id = auth.uid());

create policy "publik baca catatan published" on public.notes for select using (status = 'published');
create policy "admin baca semua" on public.notes for select using (public.is_admin());
create policy "admin tambah" on public.notes for insert with check (public.is_admin() and created_by = auth.uid());
create policy "admin ubah" on public.notes for update using (public.is_admin()) with check (public.is_admin());
create policy "admin hapus" on public.notes for delete using (public.is_admin());

-- Storage
insert into storage.buckets (id, name, public) values ('attachments', 'attachments', true) on conflict do nothing;
create policy "publik baca lampiran" on storage.objects for select using (bucket_id = 'attachments');
create policy "admin unggah lampiran" on storage.objects for insert with check (bucket_id = 'attachments' and public.is_admin());
create policy "admin ubah lampiran" on storage.objects for update using (bucket_id = 'attachments' and public.is_admin());
create policy "admin hapus lampiran" on storage.objects for delete using (bucket_id = 'attachments' and public.is_admin());

-- Setelah membuat user admin di Authentication > Users, jadikan admin:
-- update public.profiles set role = 'admin' where email = 'emailkamu@contoh.com';
