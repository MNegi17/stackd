alter table public.budgets add column notes text;
alter table public.goals add unique(id,user_id);
alter table public.goal_events drop constraint goal_events_goal_id_fkey;
alter table public.goal_events add foreign key(goal_id,user_id) references public.goals(id,user_id) on delete cascade;
create function public.touch_updated_at() returns trigger language plpgsql as $$ begin new.updated_at=now(); return new; end $$;
do $$ declare t text; begin foreach t in array array['profiles','accounts','categories','transactions','budgets','goals','subscriptions','bills'] loop execute format('alter table public.%I add column updated_at timestamptz not null default now()',t); execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',t); end loop; end $$;
-- All-or-nothing workspace restore. Reassign IDs and ownership; foreign account
-- references, invalid amounts and malformed records abort the whole transaction.
create function public.restore_backup(payload jsonb) returns void language plpgsql security invoker set search_path=public as $$
declare t text; r jsonb; rewritten jsonb; account_map jsonb := '{}'::jsonb; columns_sql text; values_sql text; new_id uuid; field text;
begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 foreach t in array array['accounts','categories','transactions','budgets','goals','subscriptions','bills'] loop
  if jsonb_typeof(payload->t) is distinct from 'array' then raise exception 'Invalid backup: % must be an array',t; end if;
 end loop;
 delete from transactions where user_id=auth.uid(); delete from subscriptions where user_id=auth.uid(); delete from bills where user_id=auth.uid(); delete from goal_events where user_id=auth.uid(); delete from goals where user_id=auth.uid(); delete from budgets where user_id=auth.uid(); delete from categories where user_id=auth.uid(); delete from accounts where user_id=auth.uid();
 foreach t in array array['accounts','categories','transactions','budgets','goals','subscriptions','bills'] loop
  for r in select value from jsonb_array_elements(payload->t) loop
   new_id:=gen_random_uuid();
   if t='accounts' then
    if account_map ? (r->>'id') then raise exception 'Duplicate account in backup'; end if;
    account_map:=account_map || jsonb_build_object(r->>'id',new_id);
   end if;
   rewritten:=(r-'created_at'-'occurrence_key') || jsonb_build_object('id',new_id,'user_id',auth.uid());
   foreach field in array array['account_id','destination_id'] loop
    if r->>field is not null then
     if not (account_map ? (r->>field)) then raise exception 'Account reference missing from backup'; end if;
     rewritten:=jsonb_set(rewritten,array[field],account_map->(r->>field));
    end if;
   end loop;
   if t='transactions' and r->>'receipt' is not null and split_part(r->>'receipt','/',1)<>auth.uid()::text then rewritten:=rewritten-'receipt'; end if;
   select string_agg(format('%I',column_name),','),string_agg(format('x.%I',column_name),',') into columns_sql,values_sql from information_schema.columns where table_schema='public' and table_name=t and rewritten ? column_name;
   execute format('insert into public.%I (%s) select %s from jsonb_populate_record(null::public.%I,$1) x',t,columns_sql,values_sql,t) using rewritten;
  end loop;
 end loop;
end $$;
