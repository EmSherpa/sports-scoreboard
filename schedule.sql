-- Set the real dates (YYYY-MM-DD) here or later in Table Editor > meet_days.
create table meet_days (day int primary key, date date);
insert into meet_days values (1,null),(2,null),(3,null),(4,null);

create table schedule (
  id int generated always as identity primary key,
  day int not null references meet_days,
  grade text not null,
  start_time time not null,
  end_time time not null,
  event text not null,
  status text not null default ''  -- e.g. Postponed or Cancelled
);
insert into schedule (day, grade, start_time, end_time, event) values
  (1,'IV–V','11:30','13:00','Futsal'),
  (1,'IV–V','13:00','14:30','Pickleball / Chess'),
  (1,'VI–VII','11:30','13:00','Basketball'),
  (1,'VI–VII','13:00','14:30','Futsal'),
  (1,'VIII–X','11:30','13:00','Volleyball'),
  (1,'VIII–X','13:00','15:00','Basketball'),
  (2,'IV–V','9:00','10:00','Basketball'),
  (2,'IV–V','10:30','13:00','Futsal'),
  (2,'IV–V','13:00','14:30','High Jump / Long Jump / Triple Jump'),
  (2,'VI–VII','9:00','10:00','High Jump / Long Jump / Triple Jump'),
  (2,'VI–VII','10:30','13:00','Basketball'),
  (2,'VI–VII','13:00','14:30','Futsal'),
  (2,'VI–VII','13:00','14:30','Pickleball and Chess'),
  (2,'VIII–X','9:00','10:30','Futsal'),
  (2,'VIII–X','11:00','13:00','High Jump / Long Jump / Triple Jump'),
  (2,'VIII–X','13:00','15:00','Basketball'),
  (2,'VIII–X','13:00','14:30','Pickleball and Chess'),
  (3,'IV–V','9:00','10:00','Pickleball and Chess – Final'),
  (3,'IV–V','10:30','13:00','Futsal'),
  (3,'IV–V','13:00','14:30','Basketball'),
  (3,'VI–VII','9:00','10:00','High Jump / Long Jump / Triple Jump'),
  (3,'VI–VII','10:30','13:00','Basketball'),
  (3,'VI–VII','13:00','14:30','Pickleball and Chess – Final'),
  (3,'VIII–X','9:00','10:30','Basketball'),
  (3,'VIII–X','11:30','13:00','Volleyball'),
  (3,'VIII–X','13:00','15:00','Futsal'),
  (4,'IV–V','9:00','10:00','Basketball – Final'),
  (4,'VI–VII','13:00','14:30','Futsal – Final'),
  (4,'VIII–X','9:00','10:30','Futsal – Final'),
  (4,'VIII–X','11:30','13:00','Volleyball – Final');

alter table meet_days enable row level security;
alter table schedule enable row level security;
grant select on meet_days, schedule to anon, authenticated;
create policy "read days" on meet_days for select using (true);
create policy "read schedule" on schedule for select using (true);
alter publication supabase_realtime add table schedule, meet_days;

-- Match the teacher update list to the real games.
update games set name = 'Futsal' where name = 'Football';
insert into games (name) values ('Pickleball'), ('Chess') on conflict (name) do nothing;
