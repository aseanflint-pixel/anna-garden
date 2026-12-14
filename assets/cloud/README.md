# Cloud login (email + password) and progress sync

Status: **on**. `assets/cloud/cloud-config.js` has the project URL and the publishable key, so the login button, banner and progress sync run. Leave either value empty to switch login off again; the site then keeps progress only on this device. The key in that file is the public publishable key. Never put a secret or service_role key there.

## Files
| file | what |
|---|---|
| `assets/cloud/cloud-config.js` | the switch: Project URL + publishable/anon key (public values). Never a secret / service_role key (cloud.js refuses them). |
| `assets/cloud/cloud.js` | built from `cloud-merge.js` (pure merge/rows logic) + `cloud-main.js` (UI, auth, sync) |
| `assets/cloud/cloud.css` | sheet, chip, banner, toast (garden / treasure themes); loaded only when switched on |
| `assets/cloud/supabase.js` | `@supabase/supabase-js` 2.119.2 UMD build, vendored (MIT, see `LICENSE-supabase-js.txt`); loaded only when switched on |
| `auth.html` | landing page for email links (confirm sign-up, reset password) |

## Hooks in existing files (merge points)
Applied by `apply_cloud_hooks.py` (idempotent; re-run it on any new page such as `p6.html`):
1. `<head>`: `<!-- cloud-login:start -->` two script tags `<!-- cloud-login:end -->`.
2. `canResetProgress()`: also true while a parent-account-password grant is active.
3. reset / import gate (`requireResetGate` in the garden pages, `startGate` in xiaoshu `assets/practice.js`):
   when signed in, ask for the parent account password first; "use the parent PIN" falls back to the PIN screen.

## What is synced
Per child profile and site, only these localStorage keys (see `CloudMerge.SITES`):
- anna-garden: `anna-garden.progress.v1` (P4), `anna-garden.pN.progress.v1`, `anna-garden[.pN].diag.v1`, `anna-garden.pN.watched.v1` — new grades (P6) are picked up automatically.
- xiaoshu-sec1: `xiaoshu-mockup.progress.v1`, `xiaoshu-mockup.diag.v1`.
Not synced: language, last grade, parent PIN and its lockout, old-bank backups.

## Merge rules
- First login on a device with records: ask; "merge" = union, the better result wins per question (right > partial > wrong > pending; mastered wins; later time wins). "Don't merge" keeps a `.before-cloud.v1` backup copy.
- Later: three-way merge against the last synced copy, so a retry (right → wrong) or a withdrawn answer on one device is kept, and changes from two devices are combined.
- 重置进度 (PIN- or password-confirmed) empties the record everywhere.
- Saves are debounced (2.5 s, at most 15 s) and also sent when the page is hidden; localStorage stays the offline copy.
- Logging out uploads first, then clears this child's records from the device (they come back on login).
