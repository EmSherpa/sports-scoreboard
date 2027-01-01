// Champion banner for the end of the meet. Remove this script tag in index.html to hide it.
(() => {
  const box = document.createElement('section');
  box.className = 'champion';
  document.getElementById('standings').before(box);
  let last = '';
  document.addEventListener('data', ev => {
    const { houses, entries } = ev.detail;
    const scores = houses.map(h => {
      const mine = entries.filter(e => e.house_id === h.id);
      return { ...h, total: mine.reduce((s, e) => s + e.points, 0), medals: ['1st', '2nd', '3rd'].map(p => mine.filter(e => e.place === p).length) };
    });
    const top = Math.max(...scores.map(h => h.total));
    const winners = scores.filter(h => h.total === top && top > 0);
    const html = winners.length ? `<p class="crown">🏆 ${winners.length > 1 ? 'Joint Champions' : 'Champions'} 🏆</p><div class="winners">${winners.map(h =>
      `<div style="--c:${esc(h.color)}"><img src="logos/${h.name.toLowerCase()}.webp" alt=""><h2>${esc(h.name)} House</h2><b>${h.total} points</b><p>🥇 ${h.medals[0]} &nbsp; 🥈 ${h.medals[1]} &nbsp; 🥉 ${h.medals[2]}</p></div>`).join('')}</div>` : '';
    box.hidden = !winners.length;
    if (html === last) return;
    box.innerHTML = last = html;
    document.querySelector('header h1').textContent = "Annual Sports Meet '26 - Final Standings";
    if (!winners.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (let i = 0; i < 140; i++) {
      const p = document.createElement('span');
      p.className = 'confetti';
      p.style.cssText = `left:${Math.random() * 100}vw;background:${[winners[0].color, '#fff', '#ffd257'][i % 3]}`;
      document.body.append(p);
      p.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translate(${Math.random() * 200 - 100}px,110vh) rotate(${Math.random() * 900}deg)` }],
        { duration: 2500 + Math.random() * 2500, delay: Math.random() * 1500, fill: 'backwards' }).onfinish = () => p.remove();
    }
  });
  refresh();
})();
