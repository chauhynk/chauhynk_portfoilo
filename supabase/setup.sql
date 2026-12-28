-- Run once in the portfolio project's SQL Editor after creating the owner in Auth.
-- Replace OWNER_USER_ID with the UUID from Authentication > Users.
begin;

create table if not exists public.portfolio_admin (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete cascade
);
alter table public.portfolio_admin enable row level security;
revoke all on public.portfolio_admin from public, anon, authenticated;
grant select on public.portfolio_admin to authenticated;

do $$
declare
  owner_uid uuid := 'OWNER_USER_ID';
begin
  if not exists (select from auth.users where id = owner_uid and email_confirmed_at is not null) then
    raise exception 'Create and confirm this user in Authentication > Users first.';
  end if;
  if exists (select from public.portfolio_admin where user_id <> owner_uid) then
    raise exception 'Another admin is already configured.';
  end if;
  insert into public.portfolio_admin(user_id) values (owner_uid) on conflict do nothing;
end $$;

create table if not exists public.portfolio_live (
  id integer primary key check (id = 1),
  revision integer not null default 0,
  site jsonb check (site is null or (jsonb_typeof(site->'projects') = 'array' and octet_length(site::text) < 750000))
);
insert into public.portfolio_live(id) values (1) on conflict do nothing;
alter table public.portfolio_live enable row level security;
revoke all on public.portfolio_live from public, anon, authenticated;
grant select on public.portfolio_live to anon, authenticated;
grant update (site, revision) on public.portfolio_live to authenticated;

drop policy if exists "portfolio own account" on public.portfolio_admin;
create policy "portfolio own account" on public.portfolio_admin
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "portfolio read published" on public.portfolio_live;
create policy "portfolio read published" on public.portfolio_live
  for select to anon, authenticated using (true);
drop policy if exists "portfolio publish" on public.portfolio_live;
create policy "portfolio publish" on public.portfolio_live
  for update to authenticated
  using (exists (select from public.portfolio_admin where user_id = (select auth.uid())))
  with check (exists (select from public.portfolio_admin where user_id = (select auth.uid())));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-images', 'portfolio-images', true, 52428800,
  array['image/jpeg', 'image/png', 'image/avif', 'image/webp', 'image/gif', 'video/mp4', 'video/webm', 'application/pdf'])
on conflict (id) do nothing;

drop policy if exists "portfolio add image" on storage.objects;
create policy "portfolio add image" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio-images' and exists (select from public.portfolio_admin where user_id = (select auth.uid())));
drop policy if exists "portfolio list images" on storage.objects;
create policy "portfolio list images" on storage.objects for select to authenticated
  using (bucket_id = 'portfolio-images' and exists (select from public.portfolio_admin where user_id = (select auth.uid())));
drop policy if exists "portfolio remove image" on storage.objects;
create policy "portfolio remove image" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio-images' and exists (select from public.portfolio_admin where user_id = (select auth.uid())));

do $$
begin
  if not exists (select from pg_publication_tables where pubname='supabase_realtime'
    and schemaname='public' and tablename='portfolio_live') then
    alter publication supabase_realtime add table public.portfolio_live;
  end if;
end $$;
notify pgrst, 'reload schema';
commit;
