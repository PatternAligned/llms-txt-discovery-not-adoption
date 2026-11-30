// For each (site, bot): of the bot's verified PAGE reads, what fraction fell within 24h AFTER one of
// its own llms.txt reads, versus the fraction of the whole window covered by such 24h intervals (the null).
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse).filter(r => r.verdict === 'VERIFIED');
const isL = r => /llms[^/]*\.txt$/.test(r.path.split('?')[0].toLowerCase());
const T = r => Date.parse(r.t);
const t0 = Math.min(...rows.map(T)), t1 = Math.max(...rows.map(T)); const H = 864e5;
console.log('window', new Date(t0).toISOString().slice(0,10), '->', new Date(t1).toISOString().slice(0,10));
const g = new Map(); for (const r of rows) { const k = r.host + '|' + r.bot; (g.get(k) || g.set(k, []).get(k)).push(r); }
console.log(['site|bot','llms','pages','pages≤24h after llms','observed%','null%','lift'].join('\t'));
for (const [k, rs] of [...g].sort()) {
  const L = rs.filter(isL).map(T).sort((a,b)=>a-b); const P = rs.filter(r => r.bucket === 'content' && !isL(r)).map(T);
  if (!L.length || !P.length) continue;
  // union of [l, l+24h]
  const iv = []; for (const l of L) { if (iv.length && l <= iv.at(-1)[1]) iv.at(-1)[1] = Math.max(iv.at(-1)[1], l + H); else iv.push([l, l + H]); }
  const cover = iv.reduce((s, [a, b]) => s + (Math.min(b, t1) - Math.max(a, t0)), 0) / (t1 - t0);
  const hit = P.filter(p => iv.some(([a, b]) => p >= a && p <= b)).length;
  console.log([k, L.length, P.length, hit, (100*hit/P.length).toFixed(0)+'%', (100*cover).toFixed(0)+'%', (hit/P.length/Math.max(cover,1e-9)).toFixed(2)].join('\t'));
}
