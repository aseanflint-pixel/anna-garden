-- Baseline of the live Bloomastery project (vepfhgwfaadviemwkmfh) as read on 14 Dec 2026.
--
-- Already in public, with RLS on: profiles, students, progress, site_state, diagnostic_results.
-- One policy per table, FOR ALL, role authenticated.
--   profiles: id = auth.uid()
--   students: owner_id = auth.uid()
--   progress, site_state, diagnostic_results: owner_id = auth.uid() AND owns_student(student_id)
-- Foreign keys cascade on delete.
-- Functions, both SECURITY DEFINER: delete_my_account(), owns_student().
-- Triggers: a profile row on signup, limit_students (at most 10 children), touch_updated_at.
-- The parent PIN hash is a site_state row: site 'account', storage_key 'parent-pin', one row per child.
-- profiles is not read by the website. There are no views and no edge functions.
--
-- Column lists are what assets/cloud/cloud.js already reads and writes, plus updated_at for
-- touch_updated_at. Do not run this file against the live project to "fix" it: the tables are
-- already there. CREATE TABLE IF NOT EXISTS does nothing when they exist, and functions,
-- triggers and policies are created only when that name is missing, so a re-run does not
-- replace a live function body or add a second trigger.
--
-- This file is for review, and for a new project. It does not add billing or referral columns.

-- ---------- tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  nickname text not null,
  avatar text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.students is 'Child profiles. Nickname only, never a real name. At most 10 per parent.';

create table if not exists public.progress (
  student_id uuid not null references public.students (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  site text not null,
  storage_key text not null,
  grade text,
  subject text,
  kp_id text not null,
  mastered boolean not null default false,
  score numeric not null default 0,
  answered integer not null default 0,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (student_id, site, storage_key, kp_id)
);

create table if not exists public.site_state (
  student_id uuid not null references public.students (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  site text not null,
  storage_key text not null,
  part text not null default '',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (student_id, site, storage_key, part)
);
comment on table public.site_state is 'Progress meta, watched lessons, and the parent PIN hash (site account, storage_key parent-pin).';

create table if not exists public.diagnostic_results (
  student_id uuid not null references public.students (id) on delete cascade,
  owner_id uuid not null references auth.users (id) on delete cascade,
  site text not null,
  storage_key text not null,
  grade text,
  attempts integer not null default 0,
  last_at timestamptz,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (student_id, site, storage_key)
);

-- ---------- functions (created only if that name is not already there) ----------
do $baseline$
begin
  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'owns_student'
  ) then
    execute $sql$
      create function public.owns_student(student_id uuid)
      returns boolean
      language sql
      stable
      security definer
      set search_path = public
      as $fn$
        select exists (
          select 1 from public.students s
          where s.id = student_id and s.owner_id = auth.uid()
        );
      $fn$
    $sql$;
  end if;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'delete_my_account'
  ) then
    execute $sql$
      create function public.delete_my_account()
      returns void
      language plpgsql
      security definer
      set search_path = public, auth
      as $fn$
      begin
        if auth.uid() is null then
          raise exception 'not authenticated';
        end if;
        delete from auth.users where id = auth.uid();
      end
      $fn$
    $sql$;
  end if;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'handle_new_user'
  ) then
    execute $sql$
      create function public.handle_new_user()
      returns trigger
      language plpgsql
      security definer
      set search_path = public
      as $fn$
      begin
        insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
        return new;
      end
      $fn$
    $sql$;
  end if;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'limit_students'
  ) then
    execute $sql$
      create function public.limit_students()
      returns trigger
      language plpgsql
      security definer
      set search_path = public
      as $fn$
      begin
        if (select count(*) from public.students where owner_id = new.owner_id) >= 10 then
          raise exception 'at most 10 child profiles';
        end if;
        return new;
      end
      $fn$
    $sql$;
  end if;

  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'touch_updated_at'
  ) then
    execute $sql$
      create function public.touch_updated_at()
      returns trigger
      language plpgsql
      as $fn$
      begin
        new.updated_at = now();
        return new;
      end
      $fn$
    $sql$;
  end if;
end
$baseline$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
revoke all on function public.owns_student(uuid) from public, anon;
grant execute on function public.owns_student(uuid) to authenticated;

-- ---------- triggers, only when that trigger name is absent ----------
do $baseline$
begin
  if not exists (select 1 from pg_trigger where tgname = 'on_auth_user_created' and not tgisinternal) then
    execute 'create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user()';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'limit_students' and not tgisinternal) then
    execute 'create trigger limit_students before insert on public.students for each row execute function public.limit_students()';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'profiles_touch_updated_at' and not tgisinternal) then
    execute 'create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at()';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'students_touch_updated_at' and not tgisinternal) then
    execute 'create trigger students_touch_updated_at before update on public.students for each row execute function public.touch_updated_at()';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'progress_touch_updated_at' and not tgisinternal) then
    execute 'create trigger progress_touch_updated_at before update on public.progress for each row execute function public.touch_updated_at()';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'site_state_touch_updated_at' and not tgisinternal) then
    execute 'create trigger site_state_touch_updated_at before update on public.site_state for each row execute function public.touch_updated_at()';
  end if;
  if not exists (select 1 from pg_trigger where tgname = 'diagnostic_results_touch_updated_at' and not tgisinternal) then
    execute 'create trigger diagnostic_results_touch_updated_at before update on public.diagnostic_results for each row execute function public.touch_updated_at()';
  end if;
end
$baseline$;

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.progress enable row level security;
alter table public.site_state enable row level security;
alter table public.diagnostic_results enable row level security;

do $baseline$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'profiles') then
    create policy profiles_owner on public.profiles
      for all to authenticated
      using (id = auth.uid())
      with check (id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'students') then
    create policy students_owner on public.students
      for all to authenticated
      using (owner_id = auth.uid())
      with check (owner_id = auth.uid());
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'progress') then
    create policy progress_owner on public.progress
      for all to authenticated
      using (owner_id = auth.uid() and public.owns_student(student_id))
      with check (owner_id = auth.uid() and public.owns_student(student_id));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'site_state') then
    create policy site_state_owner on public.site_state
      for all to authenticated
      using (owner_id = auth.uid() and public.owns_student(student_id))
      with check (owner_id = auth.uid() and public.owns_student(student_id));
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'diagnostic_results') then
    create policy diagnostic_results_owner on public.diagnostic_results
      for all to authenticated
      using (owner_id = auth.uid() and public.owns_student(student_id))
      with check (owner_id = auth.uid() and public.owns_student(student_id));
  end if;
end
$baseline$;
