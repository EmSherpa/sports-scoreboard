// Medal table, house breakdown and results grouped by event.
(() => {
  const $ = id => document.getElementById(id);
  let houses = [], entries = [], open = null;
  const places = ['1st', '2nd', '3rd'];
  const stats = h => {
    const mine = entries.filter(e => e.house_id === h.id);
    const sum = list => list.reduce((s, e) => s + e.points, 0);
    return {
      mine, total: sum(mine), medals: places.map(p => mine.filter(e => e.place === p).length),
      bonus: sum(mine.filter(e => e.place === 'Bonus')), penalty: sum(mine.filter(e => e.place === 'Penalty'))
    };
  };
  const line = (label, value) => `<tr><td>${label}</td><td class="num">${value}</td></tr>`;
  function showHouse() {
    const h = houses.find(x => x.id === open);
    if (!h) return;
    const s = stats(h);
    $('houseBody').innerHTML = `<div class="dhead" style="--c:${esc(h.color)}"><img src="${logo(h)}" alt=""><h3>${esc(h.name)} House</h3><b>${s.total}</b></div>
      <p class="medals">🥇 ${s.medals[0]} &nbsp; 🥈 ${s.medals[1]} &nbsp; 🥉 ${s.medals[2]}</p>
      <table>${line('Bonus points', s.bonus)}${line('Penalty points', s.penalty)}</table>
      <h3>Every result</h3><table>${s.mine.map(e => line(`${esc(e.event)}<br><small>${esc(e.place)}</small>`, e.points)).join('') || line('No results yet', '')}</table>`;
  }
  document.addEventListener('data', ev => {
    ({ houses, entries } = ev.detail);
    document.querySelectorAll('#standings .house').forEach(card => {
      card.tabIndex = 0; card.setAttribute('role', 'button');
      card.dataset.id = houses.find(h => h.name === card.querySelector('h2').textContent).id;
    });
    $('medalTable').innerHTML = `<tr><th>House</th><th title="1st places">🥇</th><th title="2nd places">🥈</th><th title="3rd places">🥉</th><th class="num">Points</th></tr>` +
      houses.map(h => ({ h, ...stats(h) })).sort((a, b) => b.total - a.total)
        .map(r => `<tr><td style="border-left:5px solid ${esc(r.h.color)}">${esc(r.h.name)}</td>${r.medals.map(n => `<td>${n}</td>`).join('')}<td class="num">${r.total}</td></tr>`).join('');
    const groups = new Map();
    entries.forEach(e => (groups.get(e.event) || groups.set(e.event, []).get(e.event)).push(e));
    $('byEventView').innerHTML = [...groups].map(([name, rows]) => `<div class="event"><h4>${esc(name)}</h4><table>${rows.sort((a, b) => a.place.localeCompare(b.place)).map(e => {
      const h = houses.find(x => x.id === e.house_id);
      return line(`<img src="${logo(h)}" alt=""> ${esc(e.place)} ${esc(h.name)}`, e.points);
    }).join('')}</table></div>`).join('') || '<p>No results yet.</p>';
    if ($('houseDialog').open) showHouse();
  });
  const pick = ev => {
    const card = ev.target.closest('.house');
    if (!card?.dataset.id) return;
    ev.preventDefault(); open = +card.dataset.id; showHouse(); $('houseDialog').showModal();
  };
  $('standings').addEventListener('click', pick);
  $('standings').addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') pick(ev); });
  $('closeHouse').onclick = () => $('houseDialog').close();
  // a click on the dimmed area outside the box closes it
  $('houseDialog').addEventListener('click', ev => {
    const r = ev.currentTarget.getBoundingClientRect();
    if (ev.target === ev.currentTarget && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom)) ev.currentTarget.close();
  });
  const view = byEvent => {
    $('byEventView').hidden = !byEvent; $('latestView').hidden = byEvent;
    $('vEvent').setAttribute('aria-pressed', byEvent); $('vLatest').setAttribute('aria-pressed', !byEvent);
  };
  $('vLatest').onclick = () => view(false); $('vEvent').onclick = () => view(true);
})();
