-- Sign-up source counts for the admin page. NOT applied by this pull request.
-- Jessica runs this herself in the Supabase SQL editor after reading it.
--
-- Run migrations/20261215120000_admin.sql first if public.admin_overview does not exist yet.
-- This file only replaces that function. It does not add a table or a column.
-- Parents already store source and source_other with auth.updateUser({ data: { source, source_other } }).
-- Those keys land in auth.users.raw_user_meta_data. This function counts them.
-- The result is counts only: no email, no source_other text, no child row.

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
  ),
  src as (
    select case
             when coalesce(raw_user_meta_data->>'source', '') in
               ('xhs', 'friend', 'school', 'search', 'meta', 'whatsapp', 'other', 'skip')
             then raw_user_meta_data->>'source'
             else 'unset'
           end as source,
           count(*)::int as n
    from auth.users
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
    'sources', coalesce((select jsonb_agg(jsonb_build_object('source', source, 'n', n) order by n desc, source) from src), '[]'::jsonb),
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

revoke all on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated;
