# Principal TPM · Enterprise Transformation, Content Supply Chain & AI Innovation — Command Center

Command center for the Robert Half role **Principal Technical Program Manager (Enterprise Transformation, Content Supply Chain & AI Innovation)** — San Jose, CA (hybrid, or remote with onsite visits) — prepared by Kenneth P. Barnes (UCS Solutions).

| What | Where |
|---|---|
| Command center, one self-contained HTML file | `dist/Principal-TPM-Enterprise-Transformation-CSC-AIX-CommandCenter-v1.html` (same file as `index.html`) |
| View it in a browser without downloading | [raw.githack.com preview](https://raw.githack.com/kennyb7322/Engagements/main/principal-tpm-csc-aix/index.html) |
| Sources the command center is built from | `src/` |

Open the HTML file in any modern browser. There is nothing to install and no server.

## What the command center shows

- **Job-description crosswalk** — all 23 lines of the position overview mapped to evidence, filterable and searchable; two are marked *Partly* where the evidence is indirect
- **Program operating model** — six phases from inception to value realization, with artifacts, forums and exit criteria
- **Governance forums** — steering, operating, portfolio, architecture, AI review and release boards: chair, cadence and decision rights
- **Program dashboard** — an *illustrative sample* of the steering view: milestone health, value realization against target, RAID mix
- **Content Supply Chain** — eight stages (intake, creation, review, asset management, localization, orchestration, activation, measurement) with the Adobe platform behind each and the measure the program tracks
- **3D program map** — the program office, the eight stages and the six AI patterns, linked
- **AI Innovation** — six AI patterns that make delivery more effective, each with a flow, building blocks, controls and a success measure
- **AI controls** — human-in-the-loop approval, brand and content credentials, evaluation gates, access boundaries, audit
- **Evidence**, **first 90 days**, **mobilization checklist**, **questions for the hiring manager**, **sources**

Every tile, row and 3D node opens a nine-part detail: what it is, how it works, where used, use cases, examples, dependencies, interdependencies, when to use, future thinking. Dark and light themes; the choice is remembered in the browser.

## Build

Needs Node 18 or later. No packages to install.

```bash
npm run build    # src/ -> dist/…-v1.html and index.html
npm run check    # 21 pre-ship checks
npm test         # build, then check
```

`scripts/build.mjs` inlines `src/styles.css`, `src/data.js` and `src/app.js` into `src/index.template.html`. Version and date come from `src/meta.json`; to cut v2, change them there and rebuild.

## Editing content

All text lives in `src/data.js`: position-overview lines and evidence (`REQS`), operating-model phases, forums, content supply chain stages, AI patterns, controls, evidence, plan, checklist, questions and sources. Change it there, then `npm test`.

## Notes on the content

- Evidence statements are taken from the candidate resume, which is sent separately and kept outside this repository.
- Dashboard figures and pattern flows are illustrative. No client data is used.
- Adobe platform descriptions follow the Adobe pages listed under Sources in the command center.
- Chart.js 4.4.1 and Three.js r128 load from cdnjs; fonts from Google Fonts. If a CDN is unreachable the page still works, with tables and a node list in place of the charts and the 3D map.

Kenneth P. Barnes · UCS Solutions (Ultimate Computer Solutions, Inc.) · est. 1993 · KBarnes@ucsolutions.com · [ucsolutions.com](https://ucsolutions.com) · [github.com/kennyb7322](https://github.com/kennyb7322)
