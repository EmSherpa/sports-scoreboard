// Animations for the public scoreboard. Delete the script tag in index.html to turn them off.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.getElementById('standings');
  let before = null, leader = '';
  const count = (el, from, to) => {
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / 1400);
      el.textContent = Math.round(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = from; requestAnimationFrame(step);
  };
  const confetti = color => {
    for (let i = 0; i < 90; i++) {
      const p = document.createElement('span');
      p.className = 'confetti';
      p.style.cssText = `left:${Math.random() * 100}vw;background:${[color, '#fff', '#ffd257'][i % 3]}`;
      document.body.append(p);
      p.animate([{ transform: 'translateY(0) rotate(0)' }, { transform: `translate(${Math.random() * 160 - 80}px, 110vh) rotate(${Math.random() * 900}deg)` }],
        { duration: 2200 + Math.random() * 1800, delay: Math.random() * 500, fill: 'backwards', easing: 'ease-in' }).onfinish = () => p.remove();
    }
  };
  const announce = gains => {
    document.querySelector('.announce')?.remove();
    const d = document.createElement('div');
    d.className = 'announce'; d.setAttribute('role', 'status');
    gains.forEach(g => {
      const row = document.createElement('p'), img = new Image();
      img.src = g.img; img.alt = '';
      row.append(img, `${g.name} House ${g.diff > 0 ? '+' : ''}${g.diff}`);
      d.append(row);
    });
    document.body.append(d);
    setTimeout(() => d.remove(), 6000);
  };
  new MutationObserver(() => {
    const now = {}, gains = [];
    let top = null;
    box.querySelectorAll('.house').forEach((card, i) => {
      const name = card.querySelector('h2').textContent, scoreEl = card.querySelector('b');
      const score = +scoreEl.textContent, old = before?.[name];
      now[name] = { score, x: card.offsetLeft, y: card.offsetTop };
      if (card.classList.contains('first')) top ??= { name, card };
      if (!before) {
        card.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 150, fill: 'backwards', easing: 'ease-out' });
        card.querySelector('i').animate([{ width: '0%' }, {}], { duration: 1400, delay: i * 150, fill: 'backwards' });
        count(scoreEl, 0, score);
      } else if (old) {
        const dx = old.x - card.offsetLeft, dy = old.y - card.offsetTop;
        if (dx || dy) card.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
        if (score !== old.score) {
          count(scoreEl, old.score, score);
          gains.push({ name, diff: score - old.score, img: card.querySelector('img').src });
          card.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }], { duration: 700, iterations: 3 });
        }
      }
    });
    if (before && gains.length) announce(gains);
    if (before && top && top.name !== leader) confetti(getComputedStyle(top.card).getPropertyValue('--c'));
    leader = top?.name ?? '';
    before = now;
    // keeps the leader's floating crest smooth across refreshes
    box.style.setProperty('--t', `-${performance.now() % 3000}ms`);
  }).observe(box, { childList: true });
})();
