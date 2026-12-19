-- V2 : analyses expérimentales, contenus administrables.

-- 1) Les analyses peuvent désormais porter sur les mouvements expérimentaux (fentes, pont, curl…).
alter table public.analyses drop constraint if exists analyses_exercise_check;
alter table public.analyses add constraint analyses_exercise_check
  check (exercise is null or exercise in ('squat','pushup','lunge','bridge','curl','press','pullup','lateral-raise'));

-- 2) Contenus gérés depuis /admin (exercices masqués / mis en avant, vidéos, brouillons d'offres).
--    Écrit et lu uniquement par le serveur (service role) ; aucune policy publique.
create table if not exists public.admin_content (
  kind text not null check (kind in ('exercise','offer','program')),
  key text not null,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by text,
  primary key (kind, key)
);
alter table public.admin_content enable row level security;

-- 3) Index utiles au tableau de bord administrateur.
create index if not exists events_created on public.events (created_at desc);
create index if not exists events_anon_created on public.events (anon_id, created_at desc);
