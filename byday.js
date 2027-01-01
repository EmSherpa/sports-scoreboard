// "By day" view. A result belongs to the day it was published (Nepal time).
(() => {
  const view = document.getElementById('byDayView');
  let houses = [], entries = [], days = [], rows = [], chosen = null;
  const nepal = date => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(date);
  const clean = text => text.replace(/\s*–\s*Final$/i, '').trim().toLowerCase();
  // Reads "Chess - Grade (6, 7) (Boys)" and matches it to the schedule
  const roman = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };
  const norm = text => text.toLowerCase().replace(/\b(sr|boys|girls|mixed)\b|&|\s/g, '');
  const fits = (name, row) => {
    const m = name.match(/^(.*?)\s*[-–]\s*Grade\s*\(([^)]*)\)\s*(?:\(([^)]*)\))?\s*$/i);
    if (!m) return false;
    const [, game, grades, gender = ''] = m;
    const [from, to = from] = row.grade.split(/[–-]/).map(g => roman[g.trim()]);
    const inRange = (grades.match(/\d+/g) || []).every(n => +n >= from && +n <= to);
    const wanted = row.event.match(/boys|girls/gi)?.map(x => x.toLowerCase()) || [];
    const genderOk = !gender || !wanted.length || wanted.some(w => gender.toLowerCase().includes(w));
    return inRange && genderOk && clean(row.event).split(/\s*\/\s*|\s+and\s+/).map(norm).includes(norm(game));
  };
  const house = id => houses.find(h => h.id === id);
  const order = ['1st', '2nd', '3rd', '4th', 'Bonus', 'Penalty'];
  const lines = list => [...list].sort((a, b) => order.indexOf(a.place) - order.indexOf(b.place)).map(e =>
    `<li style="--c:${esc(house(e.house_id).color)}"><span>${esc(e.place)} ${esc(house(e.house_id).name)}</span><b>${e.points}</b></li>`).join('');
  const games = list => [...new Set(list.map(e => e.event))].map(name =>
    `<div class="dcard"><strong>${esc(name)}</strong><ul>${lines(list.filter(e => e.event === name))}</ul></div>`).join('');

  function draw() {
    if (!days.length) { view.innerHTML = '<p>The day schedule is not available yet.</p>'; return; }
    const today = nepal(new Date());
    const current = chosen ?? (days.filter(d => d.date && d.date <= today).pop() || days[0]).day;
    const day = days.find(d => d.day === current);
    const results = entries.filter(e => day.date && nepal(new Date(e.created_at)) === day.date);
    const used = new Set();
    const planned = rows.filter(r => r.day === current).map(r => {
      const mine = results.filter(e => !used.has(e.id) && e.place !== 'Bonus' && e.place !== 'Penalty' && fits(e.event, r));
      mine.forEach(e => used.add(e.id));
      return `<div class="dcard"><strong>${esc(r.event)}</strong><small>Grade ${esc(r.grade)} · ${r.start_time.slice(0, 5)}</small>${games(mine) || '<small>No result yet</small>'}</div>`;
    }).join('');
    const rest = results.filter(e => !used.has(e.id));
    const extra = rest.filter(e => e.place === 'Bonus' || e.place === 'Penalty');
    const other = rest.filter(e => !extra.includes(e));
    const totals = houses.map(h => ({ h, points: results.filter(e => e.house_id === h.id).reduce((s, e) => s + e.points, 0) }))
      .sort((a, b) => b.points - a.points);
    view.innerHTML = `<div class="views">${days.map(d => `<button data-day="${d.day}" aria-pressed="${d.day === current}">Day ${d.day}</button>`).join('')}</div>
      <div class="daytotals">${totals.map(t => `<span style="--c:${esc(t.h.color)}">${esc(t.h.name)}<b>${t.points}</b></span>`).join('')}</div>
      ${planned ? `<h4>Scheduled games</h4>${planned}` : ''}${other.length ? `<h4>Other games</h4>${games(other)}` : ''}${extra.length ? `<h4>Other points</h4>${games(extra)}` : ''}`;
  }
  view.addEventListener('click', ev => {
    const day = ev.target.closest('[data-day]')?.dataset.day;
    if (day) { chosen = +day; draw(); }
  });
  document.addEventListener('data', ev => { ({ houses, entries } = ev.detail); draw(); });
  async function loadDays() {
    const [d, s] = await Promise.all([db.from('meet_days').select('*').order('day'), db.from('schedule').select('*').order('start_time').order('id')]);
    if (d.error || s.error) return;
    days = d.data; rows = s.data; draw();
  }
  loadDays(); setInterval(loadDays, 60000);
  refresh(); // in case the scores arrived before this file loaded
})();
