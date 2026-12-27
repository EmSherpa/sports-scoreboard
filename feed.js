// "Live updates" strip on the public scoreboard.
(() => {
  const box = document.createElement('section');
  box.className = 'feed'; box.hidden = true;
  box.innerHTML = '<h3>Live updates</h3><div aria-live="polite"></div>';
  document.getElementById('standings').after(box);
  let last = '';
  async function refreshFeed() {
    const { data, error } = await db.from('updates').select('*, games(name)').order('created_at', { ascending: false }).limit(5);
    if (error) return;
    const html = data.map(u => `<p><b>${esc(u.games.name)}</b> <span>${esc(u.message)}</span> <small>${new Date(u.created_at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</small></p>`).join('');
    box.hidden = !data.length;
    if (html !== last) box.lastElementChild.innerHTML = last = html;
  }
  db.channel('feed').on('postgres_changes', { event: '*', schema: 'public', table: 'updates' }, refreshFeed).subscribe();
  refreshFeed(); setInterval(refreshFeed, 20000);
})();
