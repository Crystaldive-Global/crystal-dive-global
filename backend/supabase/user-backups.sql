-- Run in Supabase SQL Editor. User-owned JSON backup; RLS is mandatory.
create table if not exists public.user_backups (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  constraint user_backups_payload_object check (jsonb_typeof(payload) = 'object')
);

alter table public.user_backups enable row level security;
revoke all on table public.user_backups from anon;
grant select, insert, update, delete on table public.user_backups to authenticated;

drop policy if exists "Users can read their own backup" on public.user_backups;
create policy "Users can read their own backup"
  on public.user_backups for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own backup" on public.user_backups;
create policy "Users can create their own backup"
  on public.user_backups for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own backup" on public.user_backups;
create policy "Users can update their own backup"
  on public.user_backups for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own backup" on public.user_backups;
create policy "Users can delete their own backup"
  on public.user_backups for delete to authenticated
  using (auth.uid() = user_id);
