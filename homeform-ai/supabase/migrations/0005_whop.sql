-- Paiements via Whop (remplace Stripe, jamais activé) + quota du coach IA.

alter table public.subscriptions drop column if exists stripe_customer_id;
alter table public.subscriptions drop column if exists stripe_subscription_id;
alter table public.subscriptions add column if not exists whop_membership_id text unique;
alter table public.subscriptions add column if not exists whop_updated_at timestamptz;

-- Applique l'état d'un abonnement Whop en une seule opération atomique :
--  * un événement plus ancien que l'état enregistré est ignoré ;
--  * un ancien abonnement terminé n'écrase jamais un abonnement en cours.
create or replace function public.apply_whop_membership(
  p_user uuid, p_membership text, p_status text, p_plan text,
  p_period_end timestamptz, p_cancel boolean, p_updated_at timestamptz
) returns text language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if not exists (select 1 from auth.users where id = p_user) then return 'unknown_user'; end if;
  insert into public.subscriptions as s (user_id, whop_membership_id, status, plan, current_period_end, cancel_at_period_end, whop_updated_at, updated_at)
  values (p_user, p_membership, p_status, p_plan, p_period_end, p_cancel, p_updated_at, now())
  on conflict (user_id) do update set
    whop_membership_id = excluded.whop_membership_id, status = excluded.status, plan = excluded.plan,
    current_period_end = excluded.current_period_end, cancel_at_period_end = excluded.cancel_at_period_end,
    whop_updated_at = excluded.whop_updated_at, updated_at = now()
  where s.whop_membership_id is null
     or (s.whop_membership_id = excluded.whop_membership_id and (s.whop_updated_at is null or excluded.whop_updated_at >= s.whop_updated_at))
     or (s.whop_membership_id <> excluded.whop_membership_id and (excluded.status in ('active','trialing') or s.status not in ('active','trialing','past_due')));
  get diagnostics n = row_count;
  return case when n = 1 then 'applied' else 'ignored' end;
end $$;

-- Encaissements (tableau de bord administrateur). Conservés après suppression du compte : obligation comptable.
create table if not exists public.payments (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null,
  membership_id text,
  amount numeric(12,2) not null,
  currency text not null,
  paid_at timestamptz not null default now()
);
create index if not exists payments_paid_at on public.payments (paid_at desc);
alter table public.payments enable row level security; -- aucune policy : serveur uniquement

-- Quota quotidien du coach IA, partagé entre toutes les instances du serveur.
create table if not exists public.coach_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);
alter table public.coach_usage enable row level security;

create or replace function public.bump_coach_usage(p_user uuid, p_limit int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare c int;
begin
  insert into public.coach_usage as u (user_id, day, count) values (p_user, current_date, 1)
  on conflict (user_id, day) do update set count = u.count + 1 returning count into c;
  return c <= p_limit;
end $$;

-- Ces fonctions ne sont appelables que par le serveur.
revoke execute on function public.apply_whop_membership(uuid, text, text, text, timestamptz, boolean, timestamptz) from public, anon, authenticated;
revoke execute on function public.bump_coach_usage(uuid, int) from public, anon, authenticated;
grant execute on function public.apply_whop_membership(uuid, text, text, text, timestamptz, boolean, timestamptz) to service_role;
grant execute on function public.bump_coach_usage(uuid, int) to service_role;

-- Les vues statistiques contournaient la RLS de « events » : réservées au serveur.
alter view public.funnel_dropoff set (security_invoker = on);
alter view public.conversion_overview set (security_invoker = on);
revoke all on public.funnel_dropoff, public.conversion_overview from anon, authenticated;
