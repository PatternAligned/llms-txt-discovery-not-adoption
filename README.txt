Paper 2, "Discovery, not adoption", version 1.2 (2026-10-03). Deposit README.

WHAT IS NEW IN v1.2
Sections 5.1 and 5.2 report the two preregistered control experiments that v1.1 listed as running
(PREREG.md, timestamped 2026-09-16, unchanged). Two sentences in Section 3.3 are corrected. No count
in Sections 1-4, 6, 7, 8 or Tables 0-2 changed. Every file from v1.1 is included unchanged except
CLAIM.md (a v1.2 note appended) and MANIFEST.sha256 (regenerated).

NEW FILES
control-reads-RESULTS.md        the read: windows, counts, Poisson intervals, verdicts, treatment-integrity notes
analyze-controls.mjs/.out.txt   primary analysis: per-day tables, Poisson 95% intervals, verdicts (Tables 3 and 4)
crosscheck-raw.mjs              independent re-count, written separately, sharing no code with the classifier
crosscheck-leftymediaco.out.txt its output for leftymediaco.com (filename control)
crosscheck-site-F.out.txt       its output for Site F (announcement control)
paper-v1.2-source.html          the v1.2 text; diff it against paper-v1.1-source.html to see every change

HOW TO REPRODUCE TABLES 3 AND 4
Node 20+. The scripts read each site's Nginx JSON access log (argus.full.log) and the classifier's per-row
verdicts (rows.jsonl, produced by scripts/filter-classify.mjs --rows, commit 3d7ebb5). Those inputs are
NOT published: they contain ordinary visitors' IP addresses (Section 7). With them in place:
  node analyze-controls.mjs   > analyze-controls.out.txt
  node crosscheck-raw.mjs     > crosscheck-<site>.out.txt
Paths and host names inside the scripts and outputs were lettered for this deposit (Site F); restore
them locally if you rerun against your own logs.

THE TWO COUNTING PATHS
filter-classify.mjs (primary): the production classifier. Crawler name from the user-agent, then identity
by operator-published IP range or, for Anthropic, the ARIN netblock 216.73.216.0/22 (Section 2.3,
Appendix A), with rotation and probe exclusions.
crosscheck-raw.mjs (independent): a plain user-agent regular expression plus the netblock / range test
only, written separately with no shared code. Every verified count in Tables 3 and 4 matched exactly.

CORRECTION NOTE
Earlier working text referred to more than 40 Bingbot robots.txt reads in one control. That count included
every request using the Bingbot user-agent string. Final results use only requests that passed the
network-verification rule: 14 reads on leftymediaco.com and 14 on Site F. The zero-fetch result is unchanged.

PRIVACY
Our own server and office addresses are replaced by [our server] / [our office]. Remaining addresses are
crawler infrastructure (e.g. Anthropic 216.73.216.0/22). No visitor IP address is included.
