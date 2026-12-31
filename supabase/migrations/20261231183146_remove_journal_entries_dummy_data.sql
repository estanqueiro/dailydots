delete from auth.users
where id = '00000000-0000-4000-8000-000000000001';

drop table if exists public.journal_entries;
drop function if exists public.set_updated_at();
