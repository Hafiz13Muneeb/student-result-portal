-- Run this in Supabase SQL Editor, or use `npm run setup:db`.

create table if not exists public.subjects (
  id bigint generated always as identity primary key,
  class_name text not null,
  section text not null,
  subject text not null,
  test_name text not null default '',
  total_marks integer not null default 0,
  teacher_name text,
  students_present integer,
  absent_roll_numbers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (class_name, section, subject, test_name)
);

create table if not exists public.results (
  id bigint generated always as identity primary key,
  subject_id bigint not null references public.subjects(id) on delete cascade,
  roll_no integer not null,
  marks numeric,
  status text not null check (status in ('present', 'absent')),
  created_at timestamptz not null default now(),
  unique (subject_id, roll_no)
);

alter table public.subjects enable row level security;
alter table public.results enable row level security;

-- Public read access (publishable key can read; writes require service role / DB access).
drop policy if exists "public read subjects" on public.subjects;
create policy "public read subjects" on public.subjects
  for select using (true);

drop policy if exists "public read results" on public.results;
create policy "public read results" on public.results
  for select using (true);
