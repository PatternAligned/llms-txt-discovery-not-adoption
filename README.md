# Discovery, not adoption: crawler retrieval of an llms.txt resource announced through robots.txt, across seven sites on one server, and what a server log can and cannot show

By **Nathan Hall**, Lefty Media Co Lab (Kansas City). ORCID [0009-0005-3040-9995](https://orcid.org/0009-0005-3040-9995).

- **Paper and data on Zenodo:** https://doi.org/10.5281/zenodo.23128812 (version 1.2)
- **All versions:** https://doi.org/10.5281/zenodo.22814843
- **Research page:** https://leftymediaco.com/research/

This repository mirrors the published Zenodo deposit file for file, plus the paper PDF. The Zenodo record is the version of record; cite the DOI.

## Abstract (from the Zenodo record)

llms.txt is usually evaluated as an un-announced file placed at /llms.txt. I measured a different and narrower question: whether verified or network-attributed crawlers retrieve a Markdown resource when its URL is announced in robots.txt through a Sitemap: directive and in page-level HTML. Across six WordPress sites and 165 announced site-days, these crawlers requested /ai/llms.txt 1,549 times, 9.4 per site-day (95% interval 8.9 to 9.9). Ten un-referenced files in the same directory received zero requests across 60 file-months; one sibling referenced only by an HTML link tag received 13, all from OpenAI crawlers. The un-announced root /llms.txt, present on all seven sites, was requested twice. A seventh site with a root file only received 373 passing crawler requests and none for llms.txt. ClaudeBot accounted for 1,131 requests and retrieved the resource a median 8 seconds after its most recent same-site robots.txt request; it retrieved the site's XML sitemap, named in the same robots.txt, at the same rate. Because the referenced resource is Markdown rather than a conforming XML sitemap, this measures URL retrieval after robots.txt discovery, not support for llms.txt or valid sitemap parsing. These observations establish retrieval of an announced URL. They do not establish recognition of llms.txt, parsing, indexing, ranking, or use in AI-generated answers. Tell a crawler where a file is and it fetches the file. That is discovery, not adoption.

 

Measurement note, version 1. The deposit archive contains the 8,336 crawler-claimed request rows with verdicts (client domains lettered, no human visitor addresses), the analysis scripts and their verbatim output, the figure, the timestamped preregistration for the two follow-up experiments described in Section 5, a data dictionary, and a SHA-256 manifest. Competing interests: the author owns Lefty Media Co and builds the plugin that announces the file measured here; see Section 8.

Version 1.1 (2026-09-21): Section 4 now opens with the directory-link confound raised by John Mueller (Google) on 2026-09-17, that &ldquo;everything llms.txt&rdquo; directory sites sweep domains for the root file and link to it, so a crawler could arrive by following those links rather than the robots.txt Sitemap: line. The announced file measured here sits at /ai/llms.txt, a path those sweeps do not check; the root /llms.txt they would link received 2 passing crawler fetches against the announced file's 1,549. A Referer audit of every llms.txt request was added to the deposit (referer-check.mjs and its output): no fetch of either file by an identified crawler carried a third-party referer. It is reported as a supporting null, not proof, because these crawlers almost never send a Referer at all. NO COUNT IN THE PAPER CHANGES BETWEEN v1 AND v1.1. Both paper-v1-source.html and paper-v1.1-source.html are in the archive so that can be checked directly.

Author's research page: leftymediaco.com/research

Version 1.2 (2026-10-03). Adds Sections 5.1 and 5.2: results of the two preregistered control experiments Version 1.1 reported as running (filename control on leftymediaco.com, announcement control on Site F), read 2026-10-03 against the live server logs, with every count reproduced by a second, separately written script (crosscheck-raw.mjs, deposited with its outputs). Corrects two sentences in Section 3.3 regarding Bingbot in light of those results: in these two controls a bare robots.txt Sitemap line did not produce a Bingbot fetch, and this data does not separate whether Bingbot is keying on the filename, the HTML link tag, or both. Also corrects Site C's industry label and letters the fleet domains that v1 and v1.1 named in the Section 4 referer table and its audit file. No count in Sections 1-4, 6, 7, or 8, or in Tables 0-2, changed from Version 1.1. Every new count is in the new Section 5 text and Tables 3 and 4, sourced from control-reads-RESULTS.md and the scripts deposited alongside this version.

## License

CC BY 4.0, same as the Zenodo record.
