-- StackD downloads. Run once in Supabase > SQL Editor.
-- Only the site's server writes and reads this (service role), so RLS is on with no policies: the public key can't touch it.

create table public.downloads (
  id         bigint generated always as identity primary key,
  email      text not null check (char_length(email) between 3 and 254),
  component  text not null check (char_length(component) between 1 and 60),
  pro        boolean not null default false,  -- true when a Pro key unlocked it
  created_at timestamptz not null default now()
);
alter table public.downloads enable row level security;
create index downloads_component on public.downloads (component);

-- Private bucket for the zips. Files are handed out only through short-lived signed links made by the server.
insert into storage.buckets (id, name, public) values ('zips', 'zips', false);
