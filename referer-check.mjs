// Referer audit for the directory-link confound (Section 4, added in v1.1).
//
// Question: did any passing (verified / network-attributed) fetch of the announced
// /ai/llms.txt or the un-announced root /llms.txt arrive with a non-empty Referer?
// A non-empty referer pointing at a third-party "everything llms.txt" directory would
// support the inbound-link mechanism raised by John Mueller (2026-09-17) and would
// undercut Section 3.3. A first-party or absent referer does not support it.
//
// Usage:
//   node referer-check.mjs <fleet.jsonl> <fleet.rows.jsonl>
//
//   fleet.jsonl      raw consolidated Nginx JSON, one line per request. Has `ref`
//                    (the Referer header) but no identity verdict.
//   fleet.rows.jsonl the same rows minus the 295 X-Lefty-Probe rows, carrying the
//                    verdict from scripts/filter-classify.mjs --rows, but no `ref`.
//
// Neither input is published: both contain the IP addresses of ordinary human
// visitors (Section 7). The two files are joined on t|ip|host|uri|status. The join
// is reported rather than assumed: `unmatched` and same-key referer `collisions`
// must both be 0 for the output to be trustworthy.
//
// Expected output on the paper's window (2026-08-17 to 2026-09-16), which also
// re-derives the paper's counts from the raw logs by an independent path:
//   /ai/llms.txt VERIFIED   1549 total, 1548 empty referer, 1 non-empty (first-party)
//   /llms.txt    VERIFIED      2 total,    0 empty referer, 2 non-empty (first-party)
//   /llms.txt    all verdicts 567 total  (= 2 passing + 565 scanners/SEO tooling)

import fs from 'node:fs';
import readline from 'node:readline';

const [rawFile, rowsFile] = process.argv.slice(2);
if (!rawFile || !rowsFile) {
  console.error('usage: node referer-check.mjs <fleet.jsonl> <fleet.rows.jsonl>');
  process.exit(1);
}

const key = (t, ip, host, uri, status) => `${t}|${ip}|${host}|${uri}|${status}`;

async function* lines(file) {
  const rl = readline.createInterface({ input: fs.createReadStream(file) });
  for await (const l of rl) if (l.trim()) yield JSON.parse(l);
}

// Pass 1: raw -> referers. Array per key so same-second collisions are visible, not silent.
const refs = new Map();
let raw = 0;
for await (const o of lines(rawFile)) {
  raw++;
  const k = key(o.t, o.ip, o.host, o.uri, o.status);
  if (!refs.has(k)) refs.set(k, []);
  refs.get(k).push(o.ref ?? '');
}

// Pass 2: classified rows -> the llms.txt fetches, with the referer joined back on.
const norm = (p) => (p || '').split('?')[0].toLowerCase();
const buckets = {};
let rows = 0, unmatched = 0, collided = 0;

for await (const o of lines(rowsFile)) {
  rows++;
  const p = norm(o.path);
  if (p !== '/ai/llms.txt' && p !== '/llms.txt') continue;

  const got = refs.get(key(o.t, o.ip, o.host, o.path, o.status));
  let ref;
  if (!got) { unmatched++; ref = '<<UNMATCHED>>'; }
  else {
    const uniq = [...new Set(got)];
    if (uniq.length > 1) collided++;
    ref = uniq[0];
  }

  const label = `${p}  ${o.verdict}`;
  buckets[label] ??= { total: 0, empty: 0, nonEmpty: new Map() };
  const b = buckets[label];
  b.total++;
  if (ref === '' || ref === '-' || ref == null) b.empty++;
  else b.nonEmpty.set(ref, (b.nonEmpty.get(ref) || 0) + 1);
}

console.log(`raw rows: ${raw}   classified rows: ${rows}`);
console.log(`join: unmatched ${unmatched}, same-key-different-referer collisions ${collided}`);
console.log('(both must be 0 for the table below to be trustworthy)\n');
console.log('PATH / VERDICT'.padEnd(34), 'total'.padStart(6), 'empty ref'.padStart(10), 'NON-EMPTY'.padStart(10));
for (const [label, b] of Object.entries(buckets).sort()) {
  console.log(label.padEnd(34), String(b.total).padStart(6), String(b.empty).padStart(10),
              String(b.total - b.empty).padStart(10));
  for (const [r, n] of [...b.nonEmpty].sort((a, c) => c[1] - a[1]).slice(0, 15)) {
    console.log('      referer:', JSON.stringify(r).slice(0, 110), '×', n);
  }
}
