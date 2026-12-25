# Sports Meet 2026 scoreboard
1. Create a Supabase project. In SQL Editor, run `schema.sql`.
2. Authentication > Users: add the two administrators (email and password). Turn off new sign-ups.
3. Make them admins (SQL Editor), once per email:
   `insert into admins select id from auth.users where email = 'name@school.edu';`
4. Put your project URL and anon/publishable key in `config.js`.
5. Deploy this folder to Vercel (framework preset "Other", no build command).

Public page: `index.html`. Admin page: `admin.html`.
