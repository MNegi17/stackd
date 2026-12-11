-- Run once in Supabase SQL Editor. Existing data is preserved.
begin;
alter table public.transactions drop constraint if exists transactions_frequency_check;
alter table public.transactions add constraint transactions_frequency_check check(frequency in ('Daily','Weekly','Monthly','Yearly'));
create or replace function public.advance_date(d date,f text) returns date language sql immutable as $$
select case when f='Daily' then d+1 when f='Weekly' then d+7 when f='Yearly' then (d+interval '1 year')::date else (d+interval '1 month')::date end
$$;
create or replace function public.daily_expenses_available() returns boolean language sql stable as $$select true$$;
revoke all on function public.daily_expenses_available() from public;
grant execute on function public.daily_expenses_available() to authenticated;
commit;
