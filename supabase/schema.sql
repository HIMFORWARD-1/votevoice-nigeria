-- VoteVoice Nigeria shared database. Paste all of this into Supabase > SQL Editor > New query > Run. Safe to run more than once.
-- VoteVoice Nigeria: anonymous records only.
-- No names, phone numbers, VINs, PVC numbers, NINs, free-text descriptions or exact GPS.
-- Places are kept at state / LGA level only. Every table has row level security.
-- The public (anon) role may INSERT validated rows; it can never SELECT raw rows.
-- Aggregates are read through votevoice_insights(), which merges small state groups.


-- 37 valid places: 36 states and the FCT.
create or replace function public.vv_valid_state(s text) returns boolean
language sql immutable as $$
  select s = any (array[
    'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta',
    'Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi',
    'Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto',
    'Taraba','Yobe','Zamfara'])
$$;

-- 1. Anonymous election-day incident reports (unverified citizen reports).
create table if not exists public.incident_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  category text not null check (category in (
    'late_materials','bvas_not_working','vote_buying','violence','intimidation',
    'missing_materials','accessibility_barrier','other')),
  state text not null check (public.vv_valid_state(state)),
  lga text not null default '' check (char_length(lga) <= 60 and lga !~ '[0-9]{6,}'),
  hour smallint check (hour between 0 and 23),
  has_photo boolean not null default false,
  is_sample boolean not null default false
);

-- 2. Result sheet checks: figures and check outcomes only. No photo, no place.
create table if not exists public.result_sheet_checks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  registered integer check (registered between 0 and 10000000),
  accredited integer check (accredited between 0 and 10000000),
  issued integer check (issued between 0 and 10000000),
  unused integer check (unused between 0 and 10000000),
  spoiled integer check (spoiled between 0 and 10000000),
  rejected integer check (rejected between 0 and 10000000),
  valid integer check (valid between 0 and 10000000),
  party_count smallint not null default 0 check (party_count between 0 and 100),
  party_total integer check (party_total between 0 and 10000000),
  checks_passed smallint not null default 0 check (checks_passed between 0 and 100),
  checks_flagged smallint not null default 0 check (checks_flagged between 0 and 100),
  flags text[] not null default '{}' check (flags <@ array['parties','issued','usedCap','accredCap','words','corrections','signatures']::text[]),
  photo_details text not null default 'not_provided' check (photo_details in ('bvas','other_device','none_found','not_provided')),
  is_sample boolean not null default false
);

-- 3. Rumour checks: topic and verdict only. The message text is never stored.
create table if not exists public.rumour_checks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  topic text not null check (topic in ('results','pvc_register','voting_day','technology','safety','logistics','other')),
  verdict text not null check (verdict in ('true','misleading','not_sure','results_claim')),
  language text not null check (language in ('en','pcm','ig','ha','yo')),
  unofficial_link boolean not null default false
);

-- 4. Usage counts (questions asked, unanswered topics, shares, CSV analyses).
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  event text not null check (event in ('ask','ask_gap','share','csv_analysis')),
  language text not null check (language in ('en','pcm','ig','ha','yo')),
  topic text not null default 'other' check (char_length(topic) <= 30)
);

create index if not exists incident_reports_created_idx on public.incident_reports (created_at);
create index if not exists result_sheet_checks_created_idx on public.result_sheet_checks (created_at);
create index if not exists rumour_checks_created_idx on public.rumour_checks (created_at);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at);

-- Row level security on every table.
alter table public.incident_reports enable row level security;
alter table public.result_sheet_checks enable row level security;
alter table public.rumour_checks enable row level security;
alter table public.analytics_events enable row level security;

-- Insert-only for the public roles. No select, update or delete policies exist,
-- so raw rows cannot be read or changed through the public API.
drop policy if exists "anon can add incident reports" on public.incident_reports;
create policy "anon can add incident reports" on public.incident_reports
  for insert to anon, authenticated with check (created_at > now() - interval '5 minutes');

drop policy if exists "anon can add sheet checks" on public.result_sheet_checks;
create policy "anon can add sheet checks" on public.result_sheet_checks
  for insert to anon, authenticated with check (created_at > now() - interval '5 minutes');

drop policy if exists "anon can add rumour checks" on public.rumour_checks;
create policy "anon can add rumour checks" on public.rumour_checks
  for insert to anon, authenticated with check (created_at > now() - interval '5 minutes');

drop policy if exists "anon can add usage counts" on public.analytics_events;
create policy "anon can add usage counts" on public.analytics_events
  for insert to anon, authenticated with check (created_at > now() - interval '5 minutes');

revoke select, update, delete on public.incident_reports, public.result_sheet_checks,
  public.rumour_checks, public.analytics_events from anon, authenticated;
grant insert on public.incident_reports, public.result_sheet_checks,
  public.rumour_checks, public.analytics_events to anon, authenticated;

-- Aggregates for the Insights dashboard. Sample records are excluded.
-- States with fewer than 5 reports are merged into one group.
create or replace function public.votevoice_insights(days integer default 90)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with
  win as (select now() - make_interval(days => greatest(1, least(days, 365))) as since),
  inc as (select * from incident_reports, win where created_at >= win.since and not is_sample),
  sht as (select * from result_sheet_checks, win where created_at >= win.since and not is_sample),
  rum as (select * from rumour_checks, win where created_at >= win.since),
  evt as (select * from analytics_events, win where created_at >= win.since),
  by_state as (select state as key, count(*)::int as count from inc group by state),
  state_rows as (
    select key, count from by_state where count >= 5
    union all
    select 'Other states (under 5 each)', sum(count)::int from by_state where count < 5 having sum(count) > 0
  ),
  langs as (
    select language as l from rum
    union all select language from evt where event in ('ask','ask_gap')
  )
  select jsonb_build_object(
    'since', (select min(created_at) from (
       select created_at from inc union all select created_at from sht
       union all select created_at from rum union all select created_at from evt) t),
    'totals', jsonb_build_object(
      'incidents', (select count(*) from inc),
      'sheets', (select count(*) from sht),
      'rumours', (select count(*) from rum),
      'questions', (select count(*) from evt where event in ('ask','ask_gap')),
      'gaps', (select count(*) from evt where event = 'ask_gap')),
    'incidentsByType', coalesce((select jsonb_agg(jsonb_build_object('key', case category when 'late_materials' then 'Late materials' when 'bvas_not_working' then 'BVAS not working'
         when 'vote_buying' then 'Vote buying' when 'violence' then 'Violence' when 'intimidation' then 'Intimidation'
         when 'missing_materials' then 'Missing materials' when 'accessibility_barrier' then 'Accessibility barrier' else 'Other' end, 'count', n) order by n desc)
       from (select category, count(*)::int n from inc group by category) x), '[]'::jsonb),
    'incidentsByState', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'count', count) order by count desc) from state_rows), '[]'::jsonb),
    'rumourTopics', coalesce((select jsonb_agg(jsonb_build_object('key', replace(topic,'_',' / '), 'count', n) order by n desc)
       from (select topic, count(*)::int n from rum group by topic) x), '[]'::jsonb),
    'rumourVerdicts', coalesce((select jsonb_agg(jsonb_build_object('key', replace(verdict,'_',' '), 'count', n) order by n desc)
       from (select verdict, count(*)::int n from rum group by verdict) x), '[]'::jsonb),
    'sheetOutcomes', coalesce((select jsonb_agg(jsonb_build_object('key', k, 'count', n) order by n desc)
       from (select case when checks_flagged = 0 then 'All checks pass' else 'Needs review' end k, count(*)::int n from sht group by 1) x), '[]'::jsonb),
    'sheetFlags', coalesce((select jsonb_agg(jsonb_build_object('key', case f
         when 'parties' then 'Party votes ≠ total valid' when 'issued' then 'Issued ≠ used + unused'
         when 'usedCap' then 'Used > accredited' when 'accredCap' then 'Accredited > registered'
         when 'words' then 'Figures ≠ words' when 'corrections' then 'Corrections marked'
         when 'signatures' then 'Signatures missing' else f end, 'count', n) order by n desc)
       from (select unnest(flags) f, count(*)::int n from sht group by 1) x), '[]'::jsonb),
    'languages', coalesce((select jsonb_agg(jsonb_build_object('key', case l when 'en' then 'English' when 'pcm' then 'Pidgin'
         when 'ig' then 'Igbo' when 'ha' then 'Hausa' when 'yo' then 'Yoruba' else l end, 'count', n) order by n desc)
       from (select l, count(*)::int n from langs group by l) x), '[]'::jsonb)
  );
$$;

revoke all on function public.votevoice_insights(integer) from public;
grant execute on function public.votevoice_insights(integer) to anon, authenticated;

-- Retention: records older than 90 days can be removed (see docs/DATASHEET.md).
-- Run manually, or schedule with pg_cron: select cron.schedule('vv-purge', '0 3 * * *', 'select public.votevoice_purge_old()');
create or replace function public.votevoice_purge_old() returns void
language sql security definer set search_path = public as $$
  delete from incident_reports where created_at < now() - interval '90 days';
  delete from result_sheet_checks where created_at < now() - interval '90 days';
  delete from rumour_checks where created_at < now() - interval '90 days';
  delete from analytics_events where created_at < now() - interval '90 days';
$$;
revoke all on function public.votevoice_purge_old() from public, anon, authenticated;

-- Make the new tables and functions visible to the API straight away.
notify pgrst, 'reload schema';
