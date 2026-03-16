-- Run this in your Supabase SQL editor.

create table if not exists public.member_profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null unique,
  email text not null,
  full_name text not null,
  state_association text not null,
  local_chapter text not null,
  graduation_year text,
  role text,
  interests text[] not null default '{}',
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists member_profiles_email_idx on public.member_profiles (email);

alter table public.member_profiles enable row level security;

-- Basic policy for development (tighten for production as needed).
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'member_profiles'
      and policyname = 'Allow anon upsert for onboarding'
  ) then
    create policy "Allow anon upsert for onboarding"
    on public.member_profiles
    for all
    to anon, authenticated
    using (true)
    with check (true);
  end if;
end
$$;
