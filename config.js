// Paste these from Supabase: Project Settings > API. Use the anon/publishable key, never the secret key.
const SUPABASE_URL = 'https://qjwmedfmhavzmrrgnrnc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_NX6OhlzZGTEcS8zOebU9Sw_eBEida8F';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
async function load() {
  const [h, e] = await Promise.all([
    db.from('houses').select('*').order('id'),
    db.from('entries').select('*').order('created_at', { ascending: false })
  ]);
  if (h.error || e.error) throw h.error || e.error;
  return { houses: h.data, entries: e.data };
}
