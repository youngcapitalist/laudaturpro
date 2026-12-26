-- Laudatur Pro — käyttäjän aktiivisuusloki ("viimeksi nähty" + mitä avattiin).
-- Aja Supabasen SQL Editorissa (jaettu projekti fskuareieemuefgxrwed).
-- Sovellus toimii ilman tätä taulua; kirjaus vain ohitetaan, kunnes taulu on olemassa.

create table if not exists public.laudatur_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  email text not null,
  event text not null,
  subject_id text,
  path text,
  meta jsonb,
  created_at timestamptz not null default now()
);

create index if not exists laudatur_activity_email_idx
  on public.laudatur_activity (email, created_at desc);
create index if not exists laudatur_activity_created_idx
  on public.laudatur_activity (created_at desc);

alter table public.laudatur_activity enable row level security;

-- Ei julkista anon-käyttöä — vain service role API:n kautta.
