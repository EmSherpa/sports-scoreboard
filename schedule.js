// Today's and upcoming matches on the public scoreboard. Dates and "today" follow Nepal time.
(() => {
  const box = document.createElement('section');
  box.hidden = true;
  box.innerHTML = '<div class="views"><button id="mToday">Today</button><button id="mNext">Upcoming</button></div><h3>Matches</h3><div id="matches"></div>';
  (document.getElementById('resultsSection') || document.querySelector('.feed') || document.getElementById('standings')).after(box);

  let days = [], rows = [], view = null;
  const toggled = new Map(); // remembers user open/close state across 60s refreshes
  const nepal = options => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu', ...options }).format(new Date());
  const clock = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

  function renderMatch(r, d, today, now) {
    const live = d.date === today && now >= r.start_time.slice(0, 5) && now < r.end_time.slice(0, 5);
    const over = d.date === today && now >= r.end_time.slice(0, 5);
    const tag = r.status || (live ? 'Now' : over ? 'Finished' : '');
    return `<div class="match${live && !r.status ? ' now' : ''}${over ? ' over' : ''}"><time>${clock(r.start_time)}<small>to ${clock(r.end_time)}</small></time><span><b>${esc(r.event)}</b><small>Grades ${esc(r.grade)}</small></span>${tag ? `<em>${esc(tag)}</em>` : ''}</div>`;
  }

  function draw() {
    const today = nepal(), now = nepal({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const todays = days.filter(d => d.date === today);
    const show = view || (todays.length ? 'today' : 'next');
    mToday.setAttribute('aria-pressed', show === 'today');
    mNext.setAttribute('aria-pressed', show === 'next');

    const list = show === 'today' ? todays : days.filter(d => !d.date || d.date > today);
    matches.innerHTML = list.map((d, idx) => {
      const label = d.date ? new Date(d.date + 'T00:00').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }) : '';
      const dayRows = rows.filter(r => r.day === d.day);
      const cards = dayRows.map(r => renderMatch(r, d, today, now)).join('');

      if (show === 'today') {
        return `<h4>Day ${d.day} ${label}</h4>${cards}`;
      }

      const isOpen = toggled.has(d.day) ? toggled.get(d.day) : idx === 0;
      return `<details class="day-group" data-day="${d.day}"${isOpen ? ' open' : ''}>
        <summary><span>Day ${d.day}${label ? ` <small>${label}</small>` : ''}</span><small class="count">${dayRows.length} ${dayRows.length === 1 ? 'match' : 'matches'}</small></summary>
        <div class="day-body">${cards || '<p>No matches listed.</p>'}</div>
      </details>`;
    }).join('') || `<p>${show === 'today' ? 'No matches scheduled today.' : 'No upcoming matches.'}</p>`;
  }

  matches.addEventListener('toggle', e => {
    if (e.target.matches('details[data-day]')) {
      toggled.set(+e.target.dataset.day, e.target.open);
    }
  }, true);

  async function refreshSchedule() {
    const [d, s] = await Promise.all([db.from('meet_days').select('*').order('day'), db.from('schedule').select('*').order('start_time').order('id')]);
    if (d.error || s.error) return draw();
    days = d.data; rows = s.data; box.hidden = !rows.length; draw();
  }

  mToday.onclick = () => { view = 'today'; draw(); };
  mNext.onclick = () => { view = 'next'; draw(); };
  db.channel('schedule').on('postgres_changes', { event: '*', schema: 'public', table: 'schedule' }, refreshSchedule).subscribe();
  refreshSchedule(); setInterval(refreshSchedule, 60000);
})();