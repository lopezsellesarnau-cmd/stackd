-- Staky waitlist. Run once in Supabase > SQL Editor (project stackd).
-- Only the site's server writes and reads it (secret key), so RLS is on with no policies.
create table public.waitlist (
  id         bigint generated always as identity primary key,
  email      text not null unique check (char_length(email) between 3 and 254),
  product    text not null default 'staky' check (char_length(product) between 1 and 30),
  source     text check (char_length(source) <= 60),  -- where on the page they joined (hero, footer…)
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
