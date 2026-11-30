# Filename control on leftymediaco.com, preregistered 2026-09-16 (before applying)
Treatment: one new Sitemap: line in robots.txt naming /ai-control/context.txt, a byte-identical copy of /ai/llms.txt.
Nothing else changes. No link tag for the new file. Client sites untouched.
Prediction: within 7 days of applying, ClaudeBot (network-attributed) fetches context.txt at the same
rate as llms.txt on this site, within the Poisson 95% interval of llms.txt's rate over the same days.
Bingbot: same, within 14 days. If context.txt stays at zero while llms.txt continues, the filename has an
effect and the paper's "generic Sitemap: URL following" reading is too narrow.
Read date: 7 days after apply (ClaudeBot), 14 (Bingbot). Data: /sites/leftymediaco.com/logs/argus.log*,
same classifier, same --rows dump, compare paths /ai/llms.txt vs /ai-control/context.txt by bot by day.
Confound to watch: Cloudflare edge cache in front of this site (both files equally affected; a floor).
Parity check on read day: md5 of both files must still match; the plugin rewrites llms.txt daily.
APPLIED 2026-09-16T23:45:41Z. robots.txt is behind a 1-day FastCGI page cache (not flushed); effective start for crawlers = by 2026-09-17T23:45Z. Read dates: ClaudeBot 2026-09-24, Bingbot 2026-10-01.

# Site F (site-F) root-file announcement, preregistered 2026-09-16 (before applying)
Treatment: one Sitemap: line in the virtual robots.txt naming the existing /llms.txt (mu-plugin, prio 30). No link tag, no /ai/, no other change.
Prediction: ClaudeBot (network-attributed) llms.txt fetches on this site go from 0 to about 6/day within 7 days of its
next robots.txt read; Bingbot from 0 to about 2/day within 14. ClaudeBot has never visited this site in the window, so a
second, weaker prediction: if ClaudeBot still does not visit at all, the test is uninformative for it and Bingbot/GPTBot decide.
If fetches stay at 0 while robots.txt is being read, the robots.txt line is not the mechanism and paper 3.3 is wrong.
Read: 2026-09-24 (ClaudeBot), 2026-10-01 (Bingbot). Data: /sites/site-F/logs/argus.log*, same classifier.
APPLIED 2026-09-16T23:46:42Z. Filter verified via wp eval; plain URL behind 1-day FastCGI cache (not flushed). Effective for crawlers by 2026-09-17T23:47Z.
