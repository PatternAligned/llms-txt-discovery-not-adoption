# Data dictionary, crawler-claimed-rows.jsonl (one JSON object per line, 8,336 rows)
Every row is a request whose user-agent named a known AI or search crawler, from the Nginx JSON access
logs of seven sites, 2026-08-17 to 2026-09-16. Rows with no crawler name (107,885) and the author's own
tagged probe requests (295) are NOT in this file. Ordinary visitor IP addresses are therefore absent.

| field | retained? | meaning |
|---|---|---|
| t | yes | request timestamp, ISO 8601 with offset (America/Chicago) |
| host | GENERALIZED | site: `leftymediaco.com` kept; client sites replaced by `site-A` .. `site-F`; one staging hostname as `site-E-staging` |
| ip | yes | source address as logged by Nginx (directly internet-facing, no proxy). Retained because it is the verification key. All rows claimed a crawler identity; addresses are crawler infrastructure or spoofers |
| bot | yes | crawler name parsed from the user-agent (lower-case token), or null |
| operator | yes | operator the name maps to |
| path | GENERALIZED | request target; any client domain string inside a path replaced by `site` |
| status | yes | HTTP status returned |
| cache | yes | Nginx FastCGI cache state, empty for static files |
| rt | yes | request time, seconds |
| identity | yes | verified / spoofed / unverified / not_ai (classifier) |
| spoof_reason | yes | rotation / range_miss / null |
| bucket | yes | content / infrastructure / probe (path class) |
| verdict | yes | VERIFIED / UNVERIFIED / PROBABLE-SPOOF / CONFIRMED-MALICIOUS / OURS-UNTAGGED |
| why | yes | one-line reason for the verdict |
| ua | yes | full user-agent string |

Removed entirely: referer, bytes, X-Forwarded-For (empty on every retained row), request length.
Not published: the 107,885 non-crawler rows (human visitors) and the raw log files; a SHA-256 manifest of
those raw files is in the author's vault and can be produced on request.
