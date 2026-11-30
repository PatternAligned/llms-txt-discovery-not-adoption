// Falsifiable cross-check: a SECOND, independent slicing of the SAME raw argus.log files,
// built without touching lib/bot-classifier.js at all (different code path, same source data).
// Method lifted from fresh-2026-09-21/analyze-fresh.mjs: UA regex name match + ClaudeBot's
// ARIN netblock 216.73.216.0/22 as the ONLY identity check (no rotation/probe-path logic,
// no FCrDNS). If this disagrees with scripts/filter-classify.mjs's VERIFIED counts, say so.
import fs from 'node:fs';

const FILE = process.argv[2];
const inNet = (ip, base, bits) => {
  const n = (s) => s.split('.').reduce((a, o) => (a << 8 >>> 0) + (+o), 0) >>> 0;
  if (!/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return false;
  const mask = bits === 0 ? 0 : (0xFFFFFFFF << (32 - bits)) >>> 0;
  return ((n(ip) & mask) >>> 0) === ((n(base) & mask) >>> 0);
};
const nameOf = (ua) => {
  const s = (ua || '').toLowerCase();
  if (/claudebot/.test(s)) return 'ClaudeBot';
  if (/bingbot/.test(s)) return 'Bingbot';
  if (/gptbot/.test(s)) return 'GPTBot';
  return null;
};

const PROBE_IPS = new Set(); // addresses that EVER sent X-Lefty-Probe -> ours
const rows = [];
for (const l of fs.readFileSync(FILE, 'utf8').split('\n')) {
  if (!l.trim()) continue;
  let o; try { o = JSON.parse(l); } catch { continue; }
  if (o.probe) { PROBE_IPS.add(o.ip); continue; }
  rows.push(o);
}
const clean = rows.filter((r) => !PROBE_IPS.has(r.ip));

const targets = process.argv.slice(3);
for (const target of targets) {
  console.log(`\n=== RAW cross-check: ${target} ===`);
  const sub = clean.filter((r) => (r.uri || '').split('?')[0].toLowerCase() === target);
  const byBotDay = {};
  for (const r of sub) {
    const bot = nameOf(r.ua);
    if (!bot) continue;
    if (bot === 'ClaudeBot' && !inNet(r.ip, '216.73.216.0', 22)) continue; // not network-verified
    const day = (r.t || '').slice(0, 10);
    byBotDay[bot] ??= {};
    byBotDay[bot][day] = (byBotDay[bot][day] || 0) + 1;
  }
  for (const bot of Object.keys(byBotDay)) {
    const days = byBotDay[bot];
    const total = Object.values(days).reduce((a, b) => a + b, 0);
    console.log(`  ${bot}: raw-regex+netblock total = ${total}  (days: ${Object.keys(days).sort().join(', ')})`);
  }
  if (!Object.keys(byBotDay).length) console.log('  (no ClaudeBot/Bingbot/GPTBot named hits, net-checked where applicable)');
}
