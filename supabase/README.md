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

`parent.html?demo=1` draws two sample children in the browser only. It does not write to the database. Add `&lang=en` for English.
