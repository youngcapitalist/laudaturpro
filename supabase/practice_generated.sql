-- AI:n luomat harjoitustehtävät — käyttäjäkohtaiset, rajattomasti lisää tason mukaan.
-- Vastaukset tallentuvat practice_attempts-tauluun question_id:llä "ai-<id>".
-- Aja Supabasen SQL Editorissa (jaettu projekti fskuareieemuefgxrwed).

create table if not exists public.practice_generated (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  email text not null,
  subject_id text not null,
  level int not null,
  module text,
  question text not null,
  options jsonb not null,
  correct_index int not null,
  explanation text not null,
  model text,
  created_at timestamptz not null default now()
);

create index if not exists practice_generated_email_subject_idx
  on public.practice_generated (email, subject_id, created_at desc);

alter table public.practice_generated enable row level security;

-- Ei julkista anon-käyttöä — vain service role API:n kautta.
