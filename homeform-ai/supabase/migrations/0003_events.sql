-- First-party analytics (funnel, analyses, conversions). No IP, no personal or health data.
create table if not exists public.events (
  id bigserial primary key,
  name text not null,
  props jsonb not null default '{}'::jsonb,
  anon_id text not null,
  session_id text not null,
  path text,
  created_at timestamptz not null default now()
);
create index if not exists events_name_created on public.events (name, created_at desc);
-- Only the server (service role) writes and reads; no public policy.
alter table public.events enable row level security;

-- Funnel: how many sessions reached each question (drop-off per step) over the last 30 days
create or replace view public.funnel_dropoff as
select props->>'variant' as variant, (props->>'step')::int as step, props->>'key' as question, count(distinct session_id) as sessions
from public.events
where name = 'funnel_question' and created_at > now() - interval '30 days'
group by 1, 2, 3
order by 1, 2;

-- Conversion overview over the last 30 days
create or replace view public.conversion_overview as
select name, count(*) as events, count(distinct session_id) as sessions
from public.events
where created_at > now() - interval '30 days'
  and name in ('page_view','funnel_start','funnel_complete','demo_interaction','result_view','cta_start_click','signup_success','checkout_click','payment_success','video_import','analysis_done','analysis_error')
group by name;
