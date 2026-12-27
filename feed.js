// "Live updates" strip on the public scoreboard.
(() => {
  const box = document.createElement('section');
  box.className = 'feed'; box.hidden = true;
  box.innerHTML = '<div aria-live="polite"></div>';
  document.getElementById('standings').after(box);
  let last = '';
  async function refreshFeed() {
    const { data, error } = await db.from('updates').select('*, games(name)').order('created_at', { ascending: false }).limit(1);
    if (error) return;
    const html = data.map(u => `<p><b>${esc(u.games.name)}</b><span><em>${esc(u.message)}</em></span><small>${new Date(u.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small></p>`).join('');
    box.hidden = !data.length;
    if (html === last) return;
    box.firstElementChild.innerHTML = last = html;
    const text = box.querySelector('em');
    // scroll only when the message is wider than the line
    if (text && text.scrollWidth > text.parentElement.clientWidth) text.classList.add('scroll');
  }
  db.channel('feed').on('postgres_changes', { event: '*', schema: 'public', table: 'updates' }, refreshFeed).subscribe();
  refreshFeed(); setInterval(refreshFeed, 20000);
})();
