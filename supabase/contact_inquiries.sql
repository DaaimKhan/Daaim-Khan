create table if not exists public.contact_inquiries (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  company text,
  project_type text not null,
  budget text,
  brief text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_inquiries enable row level security;

revoke all on public.contact_inquiries from anon, authenticated;
