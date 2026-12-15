# Connecting the shared database (Supabase)

VoteVoice Nigeria saves anonymous records to a shared Supabase database so Insights shows everyone's counts. If the database cannot be reached, records stay in the browser's local storage and Insights says “This device”. The project URL and public publishable key are built in as defaults; SUPABASE_URL and SUPABASE_ANON_KEY override them. Run supabase/schema.sql once in the SQL Editor.

1. Sign in at supabase.com and create a free project (region: closest to Nigeria, for example eu-west).
2. In the project, open **SQL Editor → New query**, paste the whole of `supabase/migrations/0001_votevoice_schema.sql` and press **Run**. It creates four tables, turns on row level security, and adds two functions.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public** key (or the publishable key).
4. In Vercel → project `votevoice-nigeria` → **Settings → Environment Variables**, add `SUPABASE_URL` and `SUPABASE_ANON_KEY` for Production and Preview. Redeploy.
5. Open `/judges`: “Shared database (Supabase): connected”. Save a sample incident, then open `/insights`: the badge reads “Shared database”.

## What is stored
| Table | Columns kept | Never kept |
|---|---|---|
| incident_reports | category, state, LGA, hour, has_photo, is_sample | description, photo, polling unit, names, phones, GPS |
| result_sheet_checks | the figures, party count and total, checks passed/flagged, flag ids, photo class | party names, the photo, the place |
| rumour_checks | topic, label, language, whether it had an unofficial link | the message text |
| analytics_events | event (ask, ask_gap, share, csv_analysis), language, topic | the question text |

## Security model
- The anon key can only **insert** rows that pass the check constraints. It cannot read, update or delete rows.
- `votevoice_insights(days)` is the only read path. It returns counts and merges states with fewer than 5 reports.
- `votevoice_purge_old()` deletes rows older than 90 days. Schedule it daily with Supabase Cron (`select cron.schedule('vv-purge', '0 3 * * *', 'select public.votevoice_purge_old()');`) or run it by hand.
- The migration was tested on Postgres (PGlite): inserts allowed, select/delete denied, bad states rejected, small groups merged.
