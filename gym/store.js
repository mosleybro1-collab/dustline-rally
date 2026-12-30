// Saves everything on this device with localStorage, using the small database API the app expects.
(() => {
  const KEY = 'byu-gym-v1', subs = [];
  const load = () => JSON.parse(localStorage.getItem(KEY) || '{}');
  const snapDoc = (p, all) => ({ exists: p in all, data: () => all[p], id: p.split('/').pop() });
  const inCol = (c, p) => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/');
  const snapCol = (c, all) => ({ docs: Object.keys(all).filter(p => inCol(c, p)).map(p => snapDoc(p, all)), metadata: { fromCache: false } });
  const tell = () => { const all = load(); subs.forEach(f => f(all)); };
  const write = async change => { const all = load(); change(all); localStorage.setItem(KEY, JSON.stringify(all)); setTimeout(tell); };
  const db = {
    doc: p => ({
      set: v => write(all => { all[p] = v; }),
      delete: () => write(all => { delete all[p]; }),
      onSnapshot: (ok, fail) => {
        if (p !== 'hours/current') return;
        // read the hours again on every open, every return to the app, and every 30 minutes
        const get = () => fetch('hours.json', { cache: 'no-cache' }).then(r => r.json()).then(v => ok({ exists: true, data: () => v })).catch(e => fail && fail(e));
        get(); setInterval(get, 18e5); document.addEventListener('visibilitychange', () => document.hidden || get());
      }
    }),
    collection: c => ({ onSnapshot: ok => { const f = all => ok(snapCol(c, all)); subs.push(f); f(load()); } })
  };
  addEventListener('storage', e => { if (e.key === KEY) tell(); });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.claude = { use: async n => n === 'db' ? db : n === 'user' ? { id: async () => 'me' } : null };
})();
