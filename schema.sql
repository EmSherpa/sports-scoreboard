create table houses (id int primary key, name text not null, color text not null);
insert into houses values (1,'Emerald','#1f9d63'),(2,'Opal','#e0a100'),(3,'Ruby','#d23345'),(4,'Lapis','#2f63d6');

create table entries (
  id bigint generated always as identity primary key,
  event text not null,
  house_id int not null references houses,
  placing text not null default '',
  points int not null,
  created_at timestamptz not null default now()
);

create table admins (user_id uuid primary key references auth.users);

alter table houses enable row level security;
alter table entries enable row level security;
alter table admins enable row level security;

grant select on houses, entries to anon, authenticated;
grant insert, update, delete on entries to authenticated;
grant select on admins to authenticated;

create policy "read houses" on houses for select using (true);
create policy "read entries" on entries for select using (true);
create policy "own admin row" on admins for select to authenticated using (user_id = auth.uid());
create policy "admins write" on entries for all to authenticated
  using (exists (select 1 from admins where user_id = auth.uid()))
  with check (exists (select 1 from admins where user_id = auth.uid()));
