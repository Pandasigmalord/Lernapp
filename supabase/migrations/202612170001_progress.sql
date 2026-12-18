-- Keep this schema out of the Data API's exposed schema list.
begin;
create schema lernapp;
revoke all on schema lernapp from public, anon;
grant usage on schema lernapp to authenticated;

create table lernapp.state (
  owner uuid primary key references auth.users(id) on delete cascade,
  epoch uuid not null default gen_random_uuid(),
  revision bigint not null default 0 check (revision >= 0)
);

create table lernapp.entries (
  owner uuid references lernapp.state(owner) on delete cascade,
  key text check (length(key) between 1 and 200),
  value jsonb not null check (octet_length(value::text) <= 524288),
  revision bigint not null check (revision > 0),
  primary key (owner, key),
  unique (owner, revision)
);

alter table lernapp.state enable row level security;
alter table lernapp.entries enable row level security;
create policy own_state on lernapp.state to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy own_entries on lernapp.entries to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
revoke all on lernapp.state, lernapp.entries from public, anon;
grant select, insert, update on lernapp.state to authenticated;
grant select, insert, update, delete on lernapp.entries to authenticated;

-- One transaction per batch. A stale writer receives the conflicting rows
-- instead of overwriting them. JSON null acts as a tombstone.
create function public.lernapp_sync(
  p_owner uuid, p_epoch uuid, p_after bigint, p_changes jsonb, p_reset boolean default false
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  s lernapp.state%rowtype;
  entry jsonb;
  old_version bigint;
  items jsonb;
begin
  if p_owner is null or p_owner is distinct from auth.uid() then
    raise insufficient_privilege;
  end if;
  if p_after is null or p_after < 0 or p_reset is null
    or jsonb_typeof(p_changes) is distinct from 'array'
    or jsonb_array_length(p_changes) > 100 then
    raise exception 'invalid batch';
  end if;
  insert into lernapp.state(owner) values (p_owner) on conflict do nothing;
  select * into strict s from lernapp.state where owner=p_owner for update;
  if p_epoch is distinct from s.epoch then
    if p_epoch is not null or p_reset then
      return jsonb_build_object('reset', true);
    end if;
    p_after := 0;
  elsif p_reset then
    if s.revision <> p_after then raise exception 'sync before reset'; end if;
    delete from lernapp.entries where owner=p_owner;
    update lernapp.state set epoch=gen_random_uuid(), revision=0
      where owner=p_owner returning * into s;
  else
    if p_after > s.revision then raise exception 'bad cursor'; end if;
    for entry in select * from jsonb_array_elements(p_changes) loop
      if jsonb_typeof(entry->'key') is distinct from 'string'
        or jsonb_typeof(entry->'rev') is distinct from 'number'
        or not (entry ? 'value') or (entry->>'rev')::bigint not between 0 and p_after then
        raise exception 'invalid change';
      end if;
      select revision into old_version from lernapp.entries
        where owner=p_owner and key=entry->>'key';
      if coalesce(old_version,0) = (entry->>'rev')::bigint then
        s.revision := s.revision + 1;
        insert into lernapp.entries (owner,key,value,revision)
        values (p_owner,entry->>'key',entry->'value',s.revision)
        on conflict (owner,key) do update set value=excluded.value, revision=excluded.revision;
      end if;
    end loop;
    if jsonb_array_length(p_changes)>0 then
      update lernapp.state set revision=s.revision where owner=p_owner;
    end if;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('key',key,'value',value,'rev',revision)), '[]')
    into items from lernapp.entries where owner=p_owner and revision>p_after;
  return jsonb_build_object('epoch',s.epoch,'cursor',s.revision,'items',items);
end $$;
revoke execute on function public.lernapp_sync(uuid,uuid,bigint,jsonb,boolean) from public, anon;
grant execute on function public.lernapp_sync(uuid,uuid,bigint,jsonb,boolean) to authenticated;
commit;
