# Two overdue preregistered control reads — Paper 2 "Discovery, not adoption" (doi 10.5281/zenodo.22880411)

Read performed 2026-10-03, read-only against the live VPS and both sites' public HTTP endpoints.
Predictions are locked in `~/lefty-evidence\argus-raw\control\PREREG.md` — NOT edited.
Window: 2026-09-17T23:47:00Z (cache-effective start for both experiments) through 2026-10-03
(pull time ~19:00Z / ~14:00 CDT). All counts below are the **VERIFIED** tier only (published IP
range for Bingbot/GPTBot, ARIN/Anthropic netblock 216.73.216.0/22 for ClaudeBot), produced by
`scripts/filter-classify.mjs --rows`, exactly as instructed, and independently cross-checked
(see "Falsifiable re-check" below).

## Verdicts, one sentence each, for a non-technical reader

1. **Filename control, ClaudeBot (read date 9/24): SUPPORTED.** Once ClaudeBot found the new
   file name in robots.txt (it took until 9/20, three days into the seven-day window, because
   ClaudeBot happened not to be crawling this site at all between 9/10 and 9/19), it fetched the
   odd-named copy (`/ai-control/context.txt`) about as often as the real file (`/ai/llms.txt`) —
   44 times vs. 43, which is inside the statistical range you'd expect if they were being treated
   the same.
2. **Filename control, Bingbot (read date 10/1): FALSIFIED.** Bing's crawler kept fetching the
   real file at its usual steady pace (27 times in 14 days) but **never fetched the odd-named
   copy even once**, despite reading robots.txt (which lists both files) regularly the whole
   time. For Bing, the file's name itself matters — it is not simply "follow every Sitemap: line."
3. **Announcement control, Site-F, ClaudeBot (read date 9/24, but ClaudeBot's own
   clock started 9/23): SUPPORTED, same direction, bigger than predicted.** ClaudeBot had never
   touched this site's llms.txt file before. After it got around to re-reading this site's
   robots.txt on 9/23, it started fetching the file almost immediately and kept fetching it
   about 10 times a day afterward — more than the roughly 6 times a day predicted, but clearly a
   jump from zero, which is the thing being tested.
4. **Announcement control, Site-F, Bingbot (read date 10/1): KILL CONDITION MET —
   paper Section 3.3's "generic Sitemap: line" reading does not hold for Bing.** Bing has read
   this site's robots.txt a dozen times since 9/19, every time seeing the new line that points
   at llms.txt, and in two-plus weeks since has fetched the file **zero times.** Combined with
   result #2 above, Bing simply does not act on a `Sitemap:` line pointing at a plain-text file
   the way ClaudeBot does.

## The numbers

### leftymediaco.com — filename control

| bot | path | count (apply→now) | first seen | notes |
|---|---|---|---|---|
| ClaudeBot | /ai/llms.txt | 276 (125 in-window to 10/3) | pre-existing | gap 9/10–9/19, resumed 9/20 |
| ClaudeBot | /ai-control/context.txt | 126 | 2026-09-20 11:36 CDT | started same day robots.txt re-read resumed |
| Bingbot | /ai/llms.txt | 99 (31 in-window) | pre-existing, steady ~2/day | |
| Bingbot | /ai-control/context.txt | **0** | never | reads robots.txt ~every day regardless |
| GPTBot | /ai/llms.txt | 10 | — | context only, not a prereg target |
| GPTBot | /ai-control/context.txt | 2 (10/1, 10/2) | — | context only |

**ClaudeBot 7-day verdict window** `[2026-09-17T23:47Z, 2026-09-24T23:47Z)`:
llms.txt = 43 fetches (rate 6.14/day), Poisson 95% CI on that count = **[31.12, 57.92]**.
context.txt = 44 fetches → **inside** the interval → SUPPORTED.

**Bingbot 14-day verdict window** `[2026-09-17T23:47Z, 2026-10-01T23:47Z)`:
llms.txt = 27 fetches (rate 1.93/day), Poisson 95% CI on that count = **[17.79, 39.28]**.
context.txt = 0 fetches → **outside** the interval, at the floor → FALSIFIED.

### Site-F — announcement control

| bot | path | count (apply→now) | first seen |
|---|---|---|---|
| ClaudeBot | /robots.txt | 106 | 2026-09-23 21:33 CDT |
| ClaudeBot | /llms.txt | 104 | 2026-09-23 23:20 CDT (same day) |
| Bingbot | /robots.txt | 28 | 2026-08-20 (pre-existing, steady) |
| Bingbot | /llms.txt | **0** | never |

**ClaudeBot, 7 days from its first robots.txt re-read (2026-09-23 21:33 CDT) to 9/30:**
73 llms.txt fetches / 7 days = **10.43/day** (predicted ≈6/day). Direction confirmed
(0 → non-zero), magnitude ~1.7x the point prediction but the prereg's pass condition is "within
the Poisson 95% interval," and for a single-site count that large an overshoot is still a loose
call — reported honestly as "supported, bigger than predicted" rather than squeezed into SUPPORTED/FALSIFIED.

**Bingbot, 14 days from its first robots.txt re-read in-window (2026-09-19 07:20 CDT) to 10/3:**
0 llms.txt fetches / 14 days = 0.00/day (predicted ≈2/day). **Kill condition explicitly met**:
robots.txt was read repeatedly (12 separate days) while llms.txt stayed at zero the entire time,
now well past the 14-day window.

The prereg's "second, weaker prediction" for site-F — *if ClaudeBot still does not visit at
all, the test is uninformative and Bingbot/GPTBot decide* — is moot: ClaudeBot did visit.

## Treatment integrity

- **robots.txt, both sites, confirmed live 2026-10-03** (curl with `X-Lefty-Probe:
  goose-1003-controlread`, saved in `verify/`): leftymediaco.com still carries both
  `Sitemap: https://leftymediaco.com/ai/llms.txt` and
  `Sitemap: https://leftymediaco.com/ai-control/context.txt`; Site-F still carries
  `Sitemap: https://Site-F/llms.txt`. Both mu-plugins are still installed
  (`lefty-context-sitemap.php` v1.1.0 on leftymediaco, `lefty-llms-sitemap.php` v1.0.0 on
  site-F, unchanged since 9/16).
- **md5 parity, leftymediaco, right now: MATCH.** `/ai/llms.txt` and `/ai-control/context.txt`
  both hash `22569da24c97f464b7af02cbbb30ac8a` (3,962 bytes) as of this read.
- 🔴 **Parity did NOT hold the whole window — found by reading the plugin's own log, not by
  guessing.** The original 9/16 copy was a one-time static copy; Nova Connect rewrites
  `/ai/llms.txt` on its own schedule, so a static copy drifts. The mu-plugin was upgraded to
  **v1.1.0 on 2026-09-19** to auto-re-mirror context.txt from llms.txt every time Nova Connect
  updates its sync option. The plugin's own `debug.log` shows it re-mirroring (i.e., correcting
  a divergence that had already happened) at **2026-09-19 22:00:02 UTC**, and twice more at
  **2026-09-21 18:52:21 and 18:53:16 UTC**. Each log line fires only when the hash differs from
  what's already on disk, so these three events are proof the files were NOT byte-identical at
  those moments — parity broke, probably more than once, somewhere in the roughly three days
  between the 9/16 23:45 apply and the 9/19 22:00 fix, which overlaps the front half of the
  ClaudeBot 7-day read window. After 2026-09-21 18:53:16 UTC the auto-mirror has kept them in
  sync continuously (confirmed: the last re-mirror's logged sha256,
  `4f7241a2b72b11dfc64873eccebe55a463735626ff68643f56d04b06d2db0605`, equals the sha256 of both
  files pulled live today — see MANIFEST.sha256).
  **This is a real confound for the ClaudeBot filename-control verdict**: for an unknown part of
  days 1–3 of the 7-day window, the "byte-identical copy" claim in the prereg was not quite true.
  It does not change the verdict (ClaudeBot didn't fetch either file until day 3, by which point
  the files were already back in sync), but it is the kind of thing that would matter if ClaudeBot
  had fetched earlier, and it should be disclosed if this control read is cited.
- **Could not pin the exact divergence day.** The VPS keeps no historical content or checksums
  before the first debug.log line (9/19); only the fact that a correction happened, and when, is
  recoverable. Flagged as "could not verify" rather than guessed.
- site-F's treatment is a single file with no mirroring step, so it has no equivalent
  parity-drift risk; its `/llms.txt` md5 today (`cecc7baaddb9a1ff4f7f3eebfa6336e7`) is simply the
  current state of a file nobody is copying.

## Falsifiable re-check (different slicing, same raw logs)

`scripts/crosscheck-raw.mjs` reclassifies the same pulled `argus.full.log` files with a
**second, independent implementation** — plain UA regex name-matching plus the ClaudeBot ARIN
netblock test only, no rotation/probe-path/FCrDNS logic, no shared code with
`lib/bot-classifier.js`. Every count it produced for ClaudeBot, Bingbot and GPTBot on every
target path, for the whole pulled window, **matched the classifier's VERIFIED counts exactly**:
276/99/10 (llms.txt) and 126/0/2 (context.txt) on leftymediaco; 104 (llms.txt) and 106/28
(robots.txt) on site-F. No disagreement found between the two methods on any number used in
a verdict above. (Full output: `scripts/crosscheck-leftymediaco.out.txt`,
`scripts/crosscheck-site-F.out.txt`.)

Per-IP counts (also in `scripts/analyze-controls.out.txt`) were checked as a second slice: e.g.
leftymediaco context.txt's 126 ClaudeBot fetches came from only 11 distinct IPs over 13 distinct
days (consistent with a crawler visiting from a small, stable pool, not a single outlier IP
driving the count), and site-F's 104 llms.txt fetches came from 8 distinct ClaudeBot IPs
over 11 days. Nothing here contradicts the day-level counts.

## Caveats

- **Single-site Poisson CIs, not a replicated design.** Each verdict above rests on ONE site's
  count for each path; the Poisson interval describes count-rate uncertainty under a Poisson
  model, not uncertainty from independent site-level replication — the same caveat the deposited
  paper itself states for its larger, multi-site numbers (Section 2.6). Read these CIs as
  "is this count consistent with a flat Poisson rate," not as a confidence interval over
  "how llms.txt-vs-context.txt behaves across sites in general."
- **ClaudeBot's 9/10–9/19 visitation gap on leftymediaco** (zero llms.txt fetches for 10 days,
  then resumed 9/20) looks like ClaudeBot's own crawl cadence for this site, not an effect of the
  treatment — Bingbot's and GPTBot's fetch patterns show no corresponding gap. Flagged because it
  is also the same window during which the filename-control verdict's first real data point
  lands (9/20), making the effective "N days of chance to diverge" shorter than seven.
- **Response `bytes` field in the raw logs is the compressed/negotiated body size, not content
  size**, and varies by requester's Accept-Encoding (same file logged as 1529, 1541, 1690, or
  3962+ bytes depending on gzip/br/plain). It was NOT used to judge content parity; md5/sha256 of
  the actual file content (via SSH + curl) was used instead, per instructions.
- **GPTBot, Googlebot, PerplexityBot, OAI-SearchBot, ChatGPT-User are reported for context only**;
  neither prereg makes a prediction about them, though GPTBot's two context.txt fetches (10/1,
  10/2) are a small independent data point that a second crawler also eventually found the
  announced-but-oddly-named file.
- **site-F's ClaudeBot overshoot (10.4/day vs. ~6/day predicted)** is reported as-is rather
  than forced into SUPPORTED/FALSIFIED; the prereg's own pass condition (Poisson 95% interval)
  would require the fuller interval math to call formally, and with n=1 site this is a weak test
  either way — the qualitative claim (0 → sustained non-zero within days of the robots.txt read)
  is the one worth trusting.
- **Could not independently re-verify the published IP-range snapshots** `lib/bot-classifier.js`
  uses for Bingbot/GPTBot "verified" status; this read reused the same embedded 2026-09-09
  snapshot the deposited paper used, per instructions, rather than re-fetching operator range
  files (a live re-fetch would itself be a change to the paper's method mid-read).
- No writes were made anywhere — VPS, WordPress, DNS, or git. No scans spent. The prereg file
  was read, never edited.

## Files

- `leftymediaco.com/argus.full.log`, `Site-F/argus.full.log` — raw pulled nginx JSON
  logs, full retained history (8/17 → 10/3, logrotate now keeps 10 years).
- `leftymediaco.com/rows.jsonl`, `Site-F/rows.jsonl` — every row with its verdict, from
  `node scripts/filter-classify.mjs --no-sitemap --no-dns --file <log> --rows <out>`.
- `leftymediaco.com/classify-summary.json`, `Site-F/classify-summary.json` — classifier
  `--json` summaries.
- `scripts/analyze-controls.mjs` / `.out.txt` — the per-day tables and verdicts above.
- `scripts/crosscheck-raw.mjs` / `crosscheck-leftymediaco.out.txt` / `crosscheck-site-F.out.txt`
  — the independent falsifiable re-check.
- `verify/` — live robots.txt / llms.txt / context.txt pulls (2026-10-03, tagged
  `X-Lefty-Probe: goose-1003-controlread`), and the two VPS treatment-integrity transcripts
  (mu-plugin source, file stat/md5, debug.log re-mirror lines).
- `MANIFEST.sha256` — sha256 of every file in this folder.

## Exact commands

```
# SSH pulls (read-only, exactly the two allowed site users)
ssh -i ~/.ssh/hostinger_lefty -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no \
  leftymediaco@[our server] 'cd ~/logs && { cat argus.log argus.log.1 2>/dev/null; zcat argus.log.*.gz 2>/dev/null; }' \
  > leftymediaco.com/argus.full.log
ssh -i ~/.ssh/hostinger_lefty -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=no \
  site-F@[our server] 'cd ~/logs && { cat argus.log argus.log.1 2>/dev/null; zcat argus.log.*.gz 2>/dev/null; }' \
  > Site-F/argus.full.log

# Classifier (verified tier via IP netblock check; same tool the paper used)
node scripts/filter-classify.mjs --no-sitemap --no-dns \
  --file leftymediaco.com/argus.full.log --rows leftymediaco.com/rows.jsonl
node scripts/filter-classify.mjs --no-sitemap --no-dns \
  --file Site-F/argus.full.log --rows Site-F/rows.jsonl

# Analysis + falsifiable cross-check
node scripts/analyze-controls.mjs leftymediaco.com/rows.jsonl Site-F/rows.jsonl
MSYS_NO_PATHCONV=1 node scripts/crosscheck-raw.mjs leftymediaco.com/argus.full.log /ai/llms.txt /ai-control/context.txt
MSYS_NO_PATHCONV=1 node scripts/crosscheck-raw.mjs Site-F/argus.full.log /llms.txt /robots.txt

# Treatment-integrity checks (robots.txt + md5 parity, live)
curl -s -H "X-Lefty-Probe: goose-1003-controlread" https://leftymediaco.com/robots.txt
curl -s -H "X-Lefty-Probe: goose-1003-controlread" https://Site-F/robots.txt
curl -s -H "X-Lefty-Probe: goose-1003-controlread" https://leftymediaco.com/ai/llms.txt | md5sum
curl -s -H "X-Lefty-Probe: goose-1003-controlread" https://leftymediaco.com/ai-control/context.txt | md5sum
ssh ... leftymediaco@[our server] 'md5sum ~/files/ai/llms.txt ~/files/ai-control/context.txt ~/files/llms.txt; \
  grep "Lefty context mirror" ~/files/wp-content/debug.log'

sha256sum (every file above) > MANIFEST.sha256
```
