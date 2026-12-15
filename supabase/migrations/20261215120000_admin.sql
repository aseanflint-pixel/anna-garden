-- Admin console for the site owner. NOT applied by this pull request.
-- Jessica runs this herself in the Supabase SQL editor after reading it.
--
-- It does not change students_limit or the *_touch triggers.
-- It does not grant parents any new write access to existing tables.
-- Ordinary users cannot insert into public.admins. There is no policy and no grant for that.
-- Make an account an admin only from the SQL editor (see the end of this file).

-- Feedback table, in case 20261215090100_feedback.sql has not been run yet.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  page text,
  lang text
);

alter table public.feedback enable row level security;
revoke all on table public.feedback from public, anon, authenticated;
grant insert on table public.feedback to authenticated;
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback
  for insert to authenticated
  with check (owner_id = auth.uid());

-- Who may open the admin page. Rows are inserted only by the database owner (SQL editor).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
comment on table public.admins is 'Site-owner accounts. Parents cannot insert rows.';

alter table public.admins enable row level security;
revoke all on table public.admins from public, anon, authenticated;
grant select on table public.admins to authenticated;
drop policy if exists admins_select_self on public.admins;
create policy admins_select_self on public.admins
  for select to authenticated
  using (user_id = auth.uid());

create or replace function public.admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  result jsonb;
begin
  if auth.uid() is null or not exists (select 1 from public.admins where user_id = auth.uid()) then
    raise exception 'not admin' using errcode = '42501';
  end if;

  with attempts as (
    select dr.student_id, att as attempt
    from public.diagnostic_results dr
    cross join lateral jsonb_array_elements(coalesce(dr.data->'attempts', '[]'::jsonb)) att
    where coalesce(dr.data->>'kind', '') = 'placement'
      and jsonb_typeof(att) = 'object'
      and att->>'finished' is not null
  ),
  latest as (
    select distinct on (student_id) student_id, attempt
    from attempts
    order by student_id, (attempt->>'finished')::bigint desc
  ),
  skills as (
    select skill
    from latest
    cross join lateral jsonb_array_elements(coalesce(attempt->'skills', '[]'::jsonb)) skill
    where jsonb_typeof(skill) = 'object'
  ),
  weak as (
    select skill->>'topic_id' as topic_id,
           count(*)::int as pupils,
           count(*) filter (where coalesce(skill->>'reached', 'none') = 'none')::int as at_none,
           count(*) filter (where skill->>'reached' = 'easy')::int as at_easy,
           count(*) filter (where skill->>'reached' = 'medium')::int as at_medium,
           count(*) filter (where skill->>'reached' = 'hard')::int as mastered
    from skills
    where coalesce(skill->>'topic_id', '') <> ''
    group by 1
  ),
  days as (
    select to_char(timezone('Asia/Singapore', created_at), 'YYYY-MM-DD') as day,
           count(*)::int as n
    from auth.users
    where created_at >= now() - interval '30 days'
    group by 1
  )
  select jsonb_build_object(
    'parents', (select count(*)::int from auth.users),
    'children', (select count(*)::int from public.students),
    'placement_children', (
      select count(distinct student_id)::int
      from public.diagnostic_results
      where coalesce(data->>'kind', '') = 'placement'
    ),
    'signups', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'n', n) order by day) from days), '[]'::jsonb),
    'weak_skills', coalesce((
      select jsonb_agg(jsonb_build_object(
        'topic_id', topic_id,
        'pupils', pupils,
        'at_none', at_none,
        'at_easy', at_easy,
        'at_medium', at_medium,
        'mastered', mastered
      ) order by (pupils - mastered) desc, topic_id)
      from weak
    ), '[]'::jsonb)
  ) into result;

  return result;
end;
$$;

create or replace function public.admin_feedback()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  result jsonb;
begin
  if auth.uid() is null or not exists (select 1 from public.admins where user_id = auth.uid()) then
    raise exception 'not admin' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(item order by created_at desc), '[]'::jsonb)
  into result
  from (
    select f.created_at,
           jsonb_build_object(
             'created_at', f.created_at,
             'email', u.email,
             'page', f.page,
             'lang', f.lang,
             'message', f.message
           ) as item
    from public.feedback f
    left join auth.users u on u.id = f.owner_id
    order by f.created_at desc
    limit 200
  ) q;

  return result;
end;
$$;

revoke all on function public.admin_overview() from public, anon;
revoke all on function public.admin_feedback() from public, anon;
grant execute on function public.admin_overview() to authenticated;
grant execute on function public.admin_feedback() to authenticated;

-- After this file has run, make Jessica's login an admin. Replace the email, then run:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'jessica@example.com'
--   on conflict (user_id) do nothing;
--
-- She then opens https://bloomastery.com/admin.html and signs in with that account.
-- The page is not linked from the garden. A parent who opens the address sees a refusal,
-- and the functions above raise 'not admin' for anyone not in public.admins.
