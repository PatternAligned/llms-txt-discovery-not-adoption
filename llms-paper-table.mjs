// Fleet-wide llms.txt paper table. Input: fleet.rows.jsonl from
//   node scripts/filter-classify.mjs --file consolidated/fleet.jsonl --json --rows consolidated/fleet.rows.jsonl
// VERIFIED rows only (published IP range, or forward-confirmed rDNS). Own probes already dropped upstream.
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse);
const V = rows.filter(r => r.verdict === 'VERIFIED');
const kind = (p) => {
  const s = (p || '').split('?')[0].toLowerCase();
  if (/llms[^/]*\.txt$/.test(s)) return 'llms.txt';
  if (s.startsWith('/ai/') || s === '/.well-known/ai-plugin.json' || /\/(ai-schema|claude|gpt|ai)\.json$/.test(s)) return 'ai-file';
  if (s === '/robots.txt') return 'robots';
  if (/sitemap[^/]*\.xml$/.test(s)) return 'sitemap';
  return null;
};
const cls = (r) => kind(r.path) || (r.bucket === 'content' ? 'page' : 'plumbing');
const day = (t) => (t || '').slice(0, 10);
const tab = (arr, k) => { const m = new Map(); for (const x of arr) { const key = k(x); m.set(key, (m.get(key) || 0) + 1); } return m; };
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';

console.log('ROWS', rows.length, '| VERIFIED', V.length, '| window', day(rows[0].t), '->', day(rows.at(-1).t));
console.log('\n== A. VERIFIED hits by operator/bot x what they read (fleet)');
const bots = [...tab(V, r => r.bot).entries()].sort((a, b) => b[1] - a[1]);
const KINDS = ['llms.txt', 'ai-file', 'robots', 'sitemap', 'page', 'plumbing'];
console.log(['bot', 'total', ...KINDS, 'sites', 'llms/page'].join('\t'));
for (const [b, n] of bots) {
  const rs = V.filter(r => r.bot === b); const t = tab(rs, cls);
  const sites = new Set(rs.map(r => r.host)).size;
  console.log([b, n, ...KINDS.map(k => t.get(k) || 0), sites, ((t.get('llms.txt') || 0) / Math.max(1, t.get('page') || 0)).toFixed(2)].join('\t'));
}
console.log('\n== B. llms.txt VERIFIED reads by site x bot');
const L = V.filter(r => cls(r) === 'llms.txt');
const hosts = [...new Set(V.map(r => r.host))].sort();
const lb = [...new Set(L.map(r => r.bot))];
console.log(['site', ...lb, 'total', 'first', 'last', 'distinct paths'].join('\t'));
for (const h of hosts) {
  const rs = L.filter(r => r.host === h); const t = tab(rs, r => r.bot);
  console.log([h, ...lb.map(b => t.get(b) || 0), rs.length, day(rs[0]?.t) || '-', day(rs.at(-1)?.t) || '-', [...new Set(rs.map(r => r.path.split('?')[0]))].join(' ')].join('\t'));
}
console.log('\n== C. llms.txt path variants (fleet, verified)');
for (const [p, n] of [...tab(L, r => r.path.split('?')[0]).entries()].sort((a, b) => b[1] - a[1])) console.log(n, p);
console.log('\n== D. status codes on VERIFIED AI rows, by site (429 = throttled at edge)');
const AIops = new Set(['openai', 'anthropic', 'perplexity']);
for (const h of hosts) {
  const rs = V.filter(r => r.host === h); const t = tab(rs, r => r.status);
  console.log(h, JSON.stringify(Object.fromEntries([...t.entries()].sort())), '| ops:', JSON.stringify(Object.fromEntries(tab(rs, r => r.operator))));
}
console.log('\n== E. cache state on VERIFIED llms.txt reads (the PHP hook could only see BYPASS/MISS)');
console.log(JSON.stringify(Object.fromEntries(tab(L, r => r.cache || '(none)'))));
console.log('\n== F. per-day VERIFIED llms.txt reads, fleet, by bot');
const days = [...new Set(V.map(r => day(r.t)))].sort();
console.log(['day', ...lb].join('\t'));
for (const d of days) { const t = tab(L.filter(r => day(r.t) === d), r => r.bot); console.log([d, ...lb.map(b => t.get(b) || 0)].join('\t')); }
console.log('\n== G. does an llms.txt read precede page reads? per (site,bot): pages in 24h AFTER a llms read vs 24h BEFORE');
const byKey = new Map();
for (const r of V) { const k = r.host + '|' + r.bot; if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(r); }
console.log(['site|bot', 'llms reads', 'pages -24h', 'pages +24h', 'pages total'].join('\t'));
for (const [k, rs] of byKey) {
  const ls = rs.filter(r => cls(r) === 'llms.txt'); if (!ls.length) continue;
  const pages = rs.filter(r => cls(r) === 'page').map(r => Date.parse(r.t));
  let before = 0, after = 0;
  for (const l of ls) { const t0 = Date.parse(l.t); for (const p of pages) { if (p > t0 && p - t0 <= 864e5) after++; else if (p < t0 && t0 - p <= 864e5) before++; } }
  console.log([k, ls.length, before, after, pages.length].join('\t'));
}
console.log('\n== H. site-E cutover (first day with >20 verified rows)');
for (const d of days) { const n = V.filter(r => r.host === 'site-E' && day(r.t) === d).length; if (n > 20) { console.log(d, n); break; } }
console.log('\n== I. NOT counted (fleet): verdict x reason');
console.log(JSON.stringify(Object.fromEntries(tab(rows.filter(r => r.verdict !== 'VERIFIED' && r.verdict !== 'NOT-AI'), r => r.verdict + ' / ' + (r.bot || '?')))));
