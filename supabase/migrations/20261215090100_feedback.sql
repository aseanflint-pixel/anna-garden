-- Parent feedback for the beta. Additive only. Do not run this on the live project until you have read it.
--
-- A signed-in parent can INSERT one row for themselves. There is no SELECT, UPDATE or DELETE
-- policy, so the browser cannot read or change feedback (including its own). The site owner
-- reads the rows in the Supabase SQL editor, which connects as a role that bypasses RLS:
--
--   select f.created_at, u.email, f.lang, f.page, f.message
--   from public.feedback f
--   join auth.users u on u.id = f.owner_id
--   order by f.created_at desc;
--
-- Do not add subscription or referral columns to this table or to any table parents can update.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  page text,
  lang text
);
comment on table public.feedback is 'Messages from a parent. Insert-only for that parent. The site owner reads them in the SQL editor.';

alter table public.feedback enable row level security;

revoke all on table public.feedback from public, anon, authenticated;
grant insert on table public.feedback to authenticated;

drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback
  for insert to authenticated
  with check (owner_id = auth.uid());
