// Live badge and instant updates. Load after the main script in index.html.
(() => {
  const status = document.getElementById('status');
  const badge = document.createElement('div');
  badge.className = 'live off'; badge.textContent = 'Connecting';
  status.before(badge);
  const update = () => {
    const ok = navigator.onLine && status.textContent.startsWith('Last updated') && !status.textContent.includes('offline');
    badge.textContent = ok ? 'Live' : status.textContent === 'Loading…' ? 'Connecting' : 'Offline';
    badge.classList.toggle('off', !ok);
  };
  new MutationObserver(update).observe(status, { childList: true, characterData: true, subtree: true });
  addEventListener('online', () => refresh()); addEventListener('offline', update);
  let wait;
  db.channel('results').on('postgres_changes', { event: '*', schema: 'public', table: 'entries' },
    () => { clearTimeout(wait); wait = setTimeout(refresh, 300); }).subscribe();
})();
