# llms.txt on a fleet of 7 sites, verified crawlers only, 2026-08-17 to 2026-09-16
Raw: consolidated/*.jsonl (nginx JSON, one line per request, own probes tagged). Rows judged by
patternaligned scripts/filter-classify.mjs (published IP ranges + FCrDNS) -> consolidated/fleet.rows.jsonl.
Analysis: analysis/*.mjs, outputs alongside. Hashes: MANIFEST.sha256.
Window loss: sensor live 8/14 on leftymediaco + site-D; logrotate (rotate 30) had already deleted
8/14-8/16 when this vault was taken. site-E cut over 2026-09-08 (staging noise before that).
What would make this wrong: the range snapshot is stale for an operator (drops real hits to spoofed);
Cloudflare edge-cache on leftymediaco + site-D hides hits that never reached nginx; a 31-day window.

## v1.1 (2026-09-21)
No count in the paper changes. Section 4 now opens with the directory-link confound raised by John
Mueller (Google) on 2026-09-17: "everything llms.txt" directory sites sweep domains for the root file
and link to it, so a crawler could reach it by following those links rather than the robots.txt line.
The announced file measured here is at /ai/llms.txt, which those sweeps do not check; the root
/llms.txt they would link got 2 passing crawler fetches against the announced file's 1,549.
Added: referer-check.mjs and referer-check.out.txt, a Referer audit of every llms.txt request. No
fetch of either file by an identified crawler carried a third-party referer. Read it as a supporting
null, not proof: these crawlers almost never send a Referer at all (1,548 of 1,549 empty).
Both paper-v1-source.html and paper-v1.1-source.html are included so a reader can diff them and
confirm for themselves that no count changed between versions.

## v1.2 (2026-10-03)
The two preregistered controls in PREREG.md were read. Filename control (leftymediaco.com): ClaudeBot
fetched the renamed copy 44 times against 43 for llms.txt, inside the preregistered interval, supported;
Bingbot fetched the copy 0 times against 27, falsified. Announcement control (Site F): ClaudeBot went from
0 to 10.43 fetches a day after its next robots.txt read, supported and larger than predicted; Bingbot read
robots.txt 14 times (verified) and fetched 0, kill condition met. In these two controls the robots.txt
Sitemap line alone was insufficient for Bingbot; whether Bingbot keys on the filename or the HTML link tag
is not separated. Section 3.3 is corrected accordingly. Treatment-integrity deviation disclosed in 5.1.
No earlier count changed. See README.txt and control-reads-RESULTS.md.
Lettering fix in v1.2: v1 and v1.1 named one fleet site by its domain in the Section 4 referer table, and referer-check.out.txt named six fleet sites. v1.2 replaces each with its letter (A to F) in both places, as the rest of the paper already did; the copy of paper-v1.1-source.html in this deposit carries the same lettering (the original is in the v1.1 record). In crawler-claimed-rows.jsonl the 44 rows from our own office address, all verdict OURS-UNTAGGED and excluded from every count, now read [our office]; no row was added, removed or reclassified. The counts are unchanged.
Label fix in v1.2: v1 and v1.1 described Site C as a truck-accessory retailer. It is a mobile dog-fitness business. Section 2.1 and Table 2 now say so. No count changed.
