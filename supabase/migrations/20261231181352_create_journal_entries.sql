create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  entry_date date not null check (entry_date >= date '1900-01-01'),
  mood text not null check (mood in ('great', 'good', 'okay', 'low', 'rough')),
  content text not null check (content ~ '\S'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger journal_entries_set_updated_at
before update on public.journal_entries
for each row execute function public.set_updated_at();

alter table public.journal_entries enable row level security;

revoke all on table public.journal_entries from anon, authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;

create policy "Users can read their own entries"
on public.journal_entries for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can create their own entries"
on public.journal_entries for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users can update their own entries"
on public.journal_entries for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users can delete their own entries"
on public.journal_entries for delete to authenticated
using ((select auth.uid()) = user_id);
