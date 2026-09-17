-- Run with `supabase db push` or paste into the Supabase SQL editor.
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(), user_id uuid unique not null references auth.users(id) on delete cascade,
  first_name text not null default '', last_name text not null default '', email text,
  phone text, role text not null default 'member', status text not null default 'pending',
  avatar_url text, secretary_scope text, secretary_scope_value text, created_at timestamptz not null default now()
);
create or replace function public.create_profile_for_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, email, first_name, last_name, phone, role, avatar_url, secretary_scope, secretary_scope_value)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'first_name', ''), coalesce(new.raw_user_meta_data->>'last_name', ''), new.raw_user_meta_data->>'phone', coalesce(new.raw_user_meta_data->>'access_request', 'member'), new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'secretary_scope', new.raw_user_meta_data->>'secretary_scope_value')
  on conflict (user_id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.create_profile_for_user();
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(), name text not null, city text, province text, address text,
  nearest_landmark text, logo_url text, created_at timestamptz not null default now()
);
create table if not exists public.church_groups (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, full_name text,
  description text, provinces text[] default '{}', contact_email text, branch_id uuid references public.branches(id), created_at timestamptz not null default now()
);
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(), group_id uuid references public.church_groups(id) on delete cascade,
  title text not null, description text, event_date date not null, event_time text, location text, flyer_url text,
  contact_person text, contact_email text, contact_phone text, created_by uuid references auth.users(id),
  branch_name text, branch_logo_url text, status text not null default 'pending', created_at timestamptz not null default now()
);
create table if not exists public.committee_members (
  id uuid primary key default gen_random_uuid(), group_id uuid references public.church_groups(id) on delete cascade,
  name text not null, email text, position text, branch text, picture_url text, status text not null default 'pending', created_at timestamptz not null default now()
);
create table if not exists public.complaints (
  id uuid primary key default gen_random_uuid(), full_name text not null, email text not null, phone text, subject text not null,
  category text, message text, branch_id uuid references public.branches(id), group_id uuid references public.church_groups(id),
  status text not null default 'open', created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.branches enable row level security;
alter table public.church_groups enable row level security;
alter table public.events enable row level security;
alter table public.committee_members enable row level security;
alter table public.complaints enable row level security;
create policy "public read branches" on public.branches for select using (true);
create policy "public read groups" on public.church_groups for select using (true);
create policy "public read events" on public.events for select using (true);
create policy "authenticated manage own profile" on public.profiles for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "authenticated create events" on public.events for insert to authenticated with check (auth.uid() = created_by);
create policy "authenticated create members" on public.committee_members for insert to authenticated with check (true);
create policy "public create complaints" on public.complaints for insert with check (true);
