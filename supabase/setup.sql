create table if not exists public.service_prices (
  service_id text primary key,
  price numeric(10, 2) not null check (price >= 0),
  updated_at timestamptz not null default now()
);

insert into public.service_prices (service_id, price)
values
  ('websites', 120),
  ('online-stores', 350),
  ('booking-apps', 180),
  ('android-apps', 500),
  ('custom-systems', 300),
  ('maintenance', 35)
on conflict (service_id) do nothing;

alter table public.service_prices enable row level security;

revoke all on public.service_prices from anon, authenticated;
grant select on public.service_prices to anon, authenticated;
grant update on public.service_prices to authenticated;

drop policy if exists "Anyone can read service prices" on public.service_prices;
create policy "Anyone can read service prices"
  on public.service_prices
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update service prices" on public.service_prices;
create policy "Admins can update service prices"
  on public.service_prices
  for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  cup_per_usd numeric(12, 2) check (cup_per_usd is null or cup_per_usd > 0),
  updated_at timestamptz not null default now()
);

insert into public.site_settings (id, cup_per_usd)
values (1, null)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant update (cup_per_usd, updated_at) on public.site_settings to authenticated;

drop policy if exists "Anyone can read site settings" on public.site_settings;
create policy "Anyone can read site settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings
  for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.maintenance_plans (
  plan_id text primary key check (plan_id in ('monthly', 'annual')),
  price_usd numeric(10, 2) not null check (price_usd >= 0),
  updated_at timestamptz not null default now()
);

insert into public.maintenance_plans (plan_id, price_usd)
values ('monthly', 35), ('annual', 350)
on conflict (plan_id) do nothing;

alter table public.maintenance_plans enable row level security;
revoke all on public.maintenance_plans from anon, authenticated;
grant select on public.maintenance_plans to anon, authenticated;
grant update (price_usd, updated_at) on public.maintenance_plans to authenticated;

drop policy if exists "Anyone can read maintenance plans" on public.maintenance_plans;
create policy "Anyone can read maintenance plans"
  on public.maintenance_plans
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can update maintenance plans" on public.maintenance_plans;
create policy "Admins can update maintenance plans"
  on public.maintenance_plans
  for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.service_requests (
  id bigint generated always as identity primary key,
  customer_name text not null check (char_length(customer_name) between 2 and 100),
  whatsapp text not null check (char_length(whatsapp) between 6 and 40),
  service_id text not null check (service_id in (
    'websites', 'online-stores', 'booking-apps', 'android-apps', 'custom-systems', 'maintenance'
  )),
  plan_id text check (plan_id is null or plan_id in ('included', 'monthly', 'annual')),
  details text not null default '' check (char_length(details) <= 2000),
  currency text not null check (currency in ('USD', 'CUP')),
  price_usd numeric(10, 2) not null check (price_usd >= 0),
  cup_per_usd numeric(12, 2),
  status text not null default 'new' check (status in ('new', 'contacted', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.service_requests enable row level security;
revoke all on public.service_requests from anon, authenticated;
grant insert (
  customer_name, whatsapp, service_id, plan_id, details, currency, price_usd, cup_per_usd
) on public.service_requests to anon, authenticated;
grant select on public.service_requests to authenticated;
grant update (status) on public.service_requests to authenticated;

drop policy if exists "Visitors can submit service requests" on public.service_requests;
create policy "Visitors can submit service requests"
  on public.service_requests
  for insert
  to anon, authenticated
  with check (status = 'new');

drop policy if exists "Admins can read service requests" on public.service_requests;
create policy "Admins can read service requests"
  on public.service_requests
  for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update service request status" on public.service_requests;
create policy "Admins can update service request status"
  on public.service_requests
  for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
