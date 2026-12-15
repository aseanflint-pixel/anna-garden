# Supabase

The site is static. The browser uses the publishable key already in `assets/cloud/cloud-config.js`. Do not change that key, and do not put a secret in the site.

Nothing in this folder has been applied to the live project. Apply it yourself, in the SQL editor, only after you have read it.

## What is already live

`profiles`, `students`, `progress`, `site_state`, `diagnostic_results`, with row level security. A parent can read and write only their own rows. `owns_student()` and `delete_my_account()` already exist. The parent PIN hash is a `site_state` row (`site` `account`, `storage_key` `parent-pin`), one per child. `profiles` is filled on signup and is not read by the website.

`migrations/20261214120000_baseline.sql` writes that shape down so it can be reviewed, and so a new project can be created from it. On the live project the tables already exist, so `CREATE TABLE IF NOT EXISTS` does nothing, and the functions, triggers and policies are created only when that name is missing. Do not expect this file to alter a column that is already there.

## What this MVP adds

`migrations/20261215090100_feedback.sql` adds `public.feedback`.

A signed-in parent can insert a message and nothing else. The website cannot read the table. To read what beta parents sent:

```sql
select f.created_at, u.email, f.lang, f.page, f.message
from public.feedback f
join auth.users u on u.id = f.owner_id
order by f.created_at desc;
```

Run that in the Supabase SQL editor.

## Login

Registration and login are the existing Supabase email, magic-link and Google flow (`auth.html`, `assets/cloud/cloud.js`). The account sheet links to the parent dashboard at `parent.html`. Progress already syncs into `progress` and `diagnostic_results` when a parent is signed in and has chosen a child. The first time, the existing merge step keeps the progress that was already on the device.

The P3 garden ladder (摸底卷) stores each attempt in `diagnostic_results` under the storage key `anna-garden.p3.placement.v1`. That key is already a diagnostic row, so it needs no new table. A skill is mastered only when the hard step is passed.

## Admin console

`admin.html` is not linked from the garden. It stays empty until Jessica runs `migrations/20261215120000_admin.sql` in the SQL editor (this repo does not apply it). That file also creates `public.feedback` if the earlier feedback migration has not been run. It does not change the live `students_limit` or `*_touch` triggers.

Then, still in the SQL editor, insert her login. Parents cannot do this themselves:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'HER_EMAIL'
on conflict (user_id) do nothing;
```

She opens `https://bloomastery.com/admin.html` and signs in. The functions `admin_overview` and `admin_feedback` raise `not admin` for every other account. The page shows account counts, sign-ups per day, how many children did the ladder, weak skills as counts only (no child names), and feedback with the account email.

Sign-up source (“where did you hear about us?”) is stored on the account as `raw_user_meta_data.source` and `source_other`. No new table. Counts appear on the admin page only after `migrations/20261215183000_signup_source.sql` has been run. That file replaces `admin_overview` and adds a `sources` list of `{source, n}`. It does not return emails, the free-text answer, or child rows. Run `20261215120000_admin.sql` first if that one is not in the database yet.

`parent.html?demo=1` draws two sample children in the browser only. It does not write to the database. Add `&lang=en` for English.
