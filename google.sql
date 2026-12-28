-- Run after updates.sql.
create table teacher_list (
  email text not null check (email = lower(email)),
  game_id int not null references games on delete cascade,
  primary key (email, game_id)
);
alter table teacher_list enable row level security;
grant select on teacher_list to authenticated;
create policy "own assignments" on teacher_list for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));

drop policy "post updates" on updates;
create policy "post updates" on updates for insert to authenticated with check (
  author = auth.uid() and (
    (lower(auth.jwt() ->> 'email') like '%@iwschool.edu.np'
      and exists (select 1 from teacher_list t where t.email = lower(auth.jwt() ->> 'email') and t.game_id = updates.game_id))
    or exists (select 1 from admins a where a.user_id = auth.uid())));

-- Edit these lines, one per teacher and game:
insert into teacher_list (email, game_id)
select v.email, g.id from (values
  ('teacher1@iwschool.edu.np', 'Basketball'),
  ('teacher2@iwschool.edu.np', 'Football')
) as v(email, game) join games g on g.name = v.game;
