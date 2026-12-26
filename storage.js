/* Everything you log lives in this browser on this phone. Two boxes:
   gymlog-data   programmes, workouts, pins, pain and rehab (same name as the first version, so its workouts carry over)
   gymlog-lists  water, food, foods, weights, goals and settings, as path -> record */
(() => {
const SK = 'gymlog-data', LK = 'gymlog-lists', BK = 'gymlog-backup-at';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const copy = v => JSON.parse(JSON.stringify(v));

/* one workout entry, tidied: one weight per set only where the sets differ, and no "0 kg" on reps-only exercises */
function tidy(e, repsOnly) {
  e = { ...e };
  if (Array.isArray(e.ws)) {
    const ws = e.ws.map(Number), good = ws.filter((w, i) => +e.r[i] > 0);
    if (new Set(ws).size < 2) { if (ws.length) e.w = ws[0]; delete e.ws; } else { e.ws = ws; e.w = Math.max(...(good.length ? good : ws)); }
  }
  delete e.ed;
  if (e.w !== undefined) e.w = +e.w || 0;
  if (repsOnly && !e.w && Array.isArray(e.r)) { delete e.w; delete e.ws; }
  return e;
}

/* a log from the first version: add the new programmes, keep everything that was logged */
function upgrade(o) {
  if (o.v === 2) return o;
  const j = copy(o), S = copy(START);
  if (!j.programs) { j.programs = [{ id: 'p1', name: 'Example upper/lower', days: j.program || [] }]; j.active = 'p1'; delete j.program; }
  const now = {}; S.programs.find(p => p.id === S.active).days.forEach(d => d.ex.forEach(x => { now[x.id] = x; }));
  const alias = {};
  j.programs.forEach(p => p.days.forEach(d => d.ex.forEach(x => { if (!now[x.id] && /alternat\w*\s+(dumb+el+|db)\s+curl/i.test(x.name || '')) alias[x.id] = 'dbc'; })));
  j.sessions = (j.sessions || []).map(s => {
    const ex = {};
    for (const id in s.ex) {
      const to = alias[id] || id, x = now[to], e = tidy(s.ex[id], !!x && x.k === 'r');
      if (to === 'bc1' && e.w === 0) continue; /* bench singles logged at 0 kg by mistake */
      if (!ex[to]) ex[to] = e;
    }
    return { ...s, ex };
  });
  S.programs.forEach(p => { if (!j.programs.some(q => q.id === p.id)) j.programs.push(p); });
  j.active = S.active; j.pins = Array.isArray(j.pins) ? j.pins : S.pins; j.pain = j.pain || []; j.rehab = j.rehab || []; j.v = 2;
  return j;
}

function loadLog() {
  const o = read(SK);
  if (!o || !Array.isArray(o.sessions)) return { ...copy(START), v: 2 };
  if (o.v === 2) return o;
  try { if (!localStorage.getItem('gymlog-data-v1')) write('gymlog-data-v1', o); } catch (e) {}
  const n = upgrade(o);
  try { write(SK, n); localStorage.removeItem('gymlog-draft'); } catch (e) {}
  return n;
}
const saveLog = S => write(SK, S);

/* the food and water side asks for a small document store: this is one, kept in localStorage */
let L = read(LK) || {};
const key = p => p.replace(/^me\//, '');
function put(path, data) { const old = L[path]; if (data === null) delete L[path]; else L[path] = data; try { write(LK, L); } catch (e) { if (old === undefined) delete L[path]; else L[path] = old; throw { code: 'quota_exceeded' }; } }
const snap = d => ({ exists: d !== undefined, data: () => d === undefined ? undefined : copy(d), metadata: { fromCache: false } });
const doc = path => { const k = key(path); return { get: async () => snap(L[k]), set: async d => put(k, copy(d)), delete: async () => put(k, null), onSnapshot: f => { f(snap(L[k])); } }; };
function collection(path) {
  const pre = key(path) + '/'; let by = null, dir = 1, max = Infinity;
  const q = { orderBy: (f, d) => { by = f; dir = d === 'desc' ? -1 : 1; return q; }, limit: n => { max = n; return q; },
    onSnapshot: f => { let a = Object.keys(L).filter(k => k.startsWith(pre)).map(k => ({ id: k.slice(pre.length), data: () => copy(L[k]) })); if (by) a.sort((x, y) => (x.data()[by] < y.data()[by] ? -1 : 1) * dir); f({ docs: a.slice(0, max), metadata: { fromCache: false } }); } };
  return q;
}

/* backups */
const backup = S => ({ app: 'gym-log', v: 2, made: new Date().toISOString(), log: S, lists: L });
const same = (a, b) => { const A = Object.keys(a.ex || {}), B = Object.keys(b.ex || {}), n = A.filter(x => B.includes(x)).length; return a.id === b.id || a.date === b.date && n > 0 && n * 2 >= Math.min(A.length, B.length); };
/* adds a backup to what is here. The backup wins where both have the same thing, and nothing else is removed */
function restore(j, S) {
  const log = j && j.log ? j.log : j;
  if (!log || !Array.isArray(log.sessions) || !(log.programs || log.program)) throw new Error('not a backup');
  const n = upgrade(log), out = copy(S);
  write('gymlog-before-restore', { log: S, lists: L });
  out.sessions = out.sessions.filter(s => !n.sessions.some(t => same(s, t))).concat(n.sessions);
  const mix = (a, b) => { b = b || []; return (a || []).filter(x => !b.some(y => y.id === x.id)).concat(b); };
  const order = n.programs.map(p => p.id); out.programs = mix(out.programs, n.programs).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  out.pain = mix(out.pain, n.pain); out.rehab = mix(out.rehab, n.rehab); out.active = n.active; out.pins = [...new Set([...(n.pins || []), ...(out.pins || [])])]; out.v = 2;
  const lists = { ...L }, inn = j.lists || {};
  for (const k in inn) { const a = lists[k], b = inn[k]; lists[k] = k.startsWith('days/') && a ? { ...b, water: mix(a.water, b.water), food: mix(a.food, b.food) } : b; }
  write(LK, lists); write(SK, out); localStorage.removeItem('gymlog-draft');
  return n.sessions.length;
}
window.STORE = { loadLog, saveLog, db: { doc, collection }, backup, restore, backedUp: () => localStorage.getItem(BK), markBackup: () => { try { localStorage.setItem(BK, new Date().toISOString().slice(0, 10)); } catch (e) {} } };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
