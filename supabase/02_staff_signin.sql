-- Convention Hub — staff sign-in, roles, edit safety, live updates (Dec 2026)
-- Run once in Supabase → SQL Editor → New query → paste → Run. Safe to run again.
--
-- BEFORE YOU RUN: change the two emails in step 5 to the right people.

-- 1) Access list: who can sign in, and what they can do
--    staff  = can see everything except the budget (week-of staff, volunteers)
--    editor = staff + can change the schedule, staff plan, directory, FAQ, map, announcements
--    admin  = everything, including Budget and the Access list
create table if not exists public.hub_users (
  email       text primary key,
  name        text,
  role        text not null default 'staff' check (role in ('staff','editor','admin')),
  active      boolean not null default true,
  created_at  timestamptz default now()
);
alter table public.hub_users enable row level security;

create or replace function public.hub_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.hub_users
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email','')) and active
$$;

drop policy if exists "read own row or admin" on public.hub_users;
create policy "read own row or admin" on public.hub_users for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email','')) or public.hub_role() = 'admin');
drop policy if exists "admin manages access" on public.hub_users;
create policy "admin manages access" on public.hub_users for all to authenticated
  using (public.hub_role() = 'admin') with check (public.hub_role() = 'admin');

-- 2) Edit safety: every saved key gets a version number
alter table public.kv add column if not exists version bigint not null default 0;

-- 3) Who can read / write which data
--    Budget keys (expenses, income, tracker, budget settings, sponsors) = admin only.
-- Remove EVERY existing rule on kv first (including whatever rule currently lets
-- anyone read it without signing in), then add the new ones.
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'kv' loop
    execute format('drop policy %I on public.kv', p.policyname);
  end loop;
end $$;
alter table public.kv enable row level security;

create policy "kv read" on public.kv for select to authenticated using (
  public.hub_role() = 'admin'
  or (public.hub_role() in ('staff','editor') and key in (
    'dsp_hub_schedule_v3','dsp_hub_people_v3','dsp_hub_blocks_v3','dsp_hub_vendors_v3',
    'dsp_hub_docs_v3','dsp_hub_faq_v3','dsp_hub_map_v3','dsp_hub_announce_v3'))
  or (public.hub_role() = 'editor' and key = 'dsp_hub_audit_v3')
);
create policy "kv insert" on public.kv for insert to authenticated with check (
  public.hub_role() = 'admin'
  or (public.hub_role() = 'editor' and key in (
    'dsp_hub_schedule_v3','dsp_hub_people_v3','dsp_hub_blocks_v3','dsp_hub_vendors_v3',
    'dsp_hub_docs_v3','dsp_hub_faq_v3','dsp_hub_map_v3','dsp_hub_announce_v3','dsp_hub_audit_v3'))
);
create policy "kv update" on public.kv for update to authenticated using (
  public.hub_role() = 'admin'
  or (public.hub_role() = 'editor' and key in (
    'dsp_hub_schedule_v3','dsp_hub_people_v3','dsp_hub_blocks_v3','dsp_hub_vendors_v3',
    'dsp_hub_docs_v3','dsp_hub_faq_v3','dsp_hub_map_v3','dsp_hub_announce_v3','dsp_hub_audit_v3'))
);
create policy "kv delete" on public.kv for delete to authenticated using (public.hub_role() = 'admin');

-- 4) Live updates: staff phones refresh the moment an editor saves
do $$ begin
  alter publication supabase_realtime add table public.kv;
exception when duplicate_object then null; end $$;

-- 5) First admins — EDIT THESE before running.
--    Keep the shared hub@deltasig.org login as admin until everyone has switched over.
insert into public.hub_users (email, name, role) values
  ('thomas@deltasig.org', 'Andrew Thomas', 'admin'),
  ('hub@deltasig.org',    'Shared admin login', 'admin')
on conflict (email) do update set role = excluded.role, active = true;

-- 6) Check: this should return 0 rows when run as an anonymous visitor. (In the SQL editor you
--    are an owner, so instead confirm the policy list below shows only the four "kv ..." rules.)
select policyname, cmd from pg_policies where schemaname = 'public' and tablename = 'kv';
