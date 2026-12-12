---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Kiln web app

Scope: the single page at web/src/App.tsx. Mode: Operate. Audience: engineers who own a service's Dockerfile, platform engineers chasing slow CI. Job: see which build steps one change reruns, the line and file that broke the cache, what it costs, and the reordered Dockerfile replayed on the same change. Content: the four inputs (Dockerfile, file list, .dockerignore, changed files) with presets, the verdict, the build replay per stage, the suggestion side by side, findings, the suggested Dockerfile and .dockerignore, share and explain. Constraints: inputs never leave the tab unless shared (URL fragment) or explained (step text and findings only); seconds are estimates and say so.

Owner away ("continue without stopping"); direction taken from the roll unattended, no decision page served.

## Direction contract

THESIS: A Docker build is a restaurant kitchen at service. The cache is the mise en place: everything prepped before service and held ready. A change is an order. A good kitchen fires only what the order needs; a badly organised one, because a single ingredient changed, throws out the prep and starts every component from raw. Kiln draws each build as the kitchen tickets on the rail: line items prepped (cached) or fired (rebuilt), the item where the prep was lost stamped with the reason, the fire time totalled at the foot; and the reorganised prep list (the suggested Dockerfile) as a second ticket for the same order. Refuses the category default: a dark terminal with a build log, green CACHED and red error lines.

OWN-WORLD: The pass of a professional kitchen. Brushed stainless ground (#dfe1e1 family) with a steel rail; thermal ticket paper (#fffefa) with black thermal print; the shell in dark range-hood steel (#24282b) with pale lettering. Heat-lamp amber (#d9730d, text #9c4f00) belongs only to fired steps, the time they cost and the stamp where the prep was lost. Ballpoint blue (#1f4fb3) belongs only to the chef's corrections: the suggested Dockerfile, its changed lines, the .dockerignore additions. Danger red (#b3261e) only for high findings. Barlow for words, set like kitchen labels; Martian Mono for everything printed on the ticket (steps, paths, seconds). Tickets have a torn top edge drawn in CSS, square corners otherwise, 1px rules, no shadows, no gradients.

STORY: The engineer pastes the Dockerfile and file list (or opens an example), picks what changed (a preset or the commit's file list), reads the verdict and the fire time, scans the ticket to the stamped line where the prep was lost and the file that did it, compares with the corrected ticket for the same order, reads the findings, copies the suggested Dockerfile and .dockerignore, and shares or asks for an explanation.

FIRST VIEWPORT: Hood-steel header band: wordmark, Examples, Share, Explain. Left 5 of 12: Dockerfile textarea (mono), then the file list, .dockerignore and the change (with preset buttons). Right 7: verdict band (verdict, fire time now and with the fix, steps fired), then the rail with two tickets side by side (This Dockerfile / Corrected), then findings, then the suggested files.

FORM: Restaurant kitchen ticket rail and prep list, candidate 5 of 7, seed:ed77ac1267d04158. Signature move: the ticket rail. Each build is a thermal ticket hanging from a steel rail: header (the order: the changed files), one line item per step in Martian Mono with its line number, prepped items printed plain with "held", fired items printed on a heat-lamp amber band with "fire" and seconds; the item where the prep was lost carries a rubber-stamp box naming why ("copies src/routes/orders.ts"); stages are separated by a dashed tear line with the stage name; skipped stages are printed in grey "not on this order"; the foot totals fire time. The corrected ticket hangs beside it with the chef's ballpoint-blue lines on the items it moved. Raises: rows of fixed-height tiles reading as a wall of orders (from the streaming wall's row discipline, taken only as the even rhythm of tickets on the rail); the fire-time total ranked by one fixed scale so tickets compare at a glance (from the star atlas's fixed magnitude ramp); the ticket's header as a stub with the order code and a sequence number (from the boarding pass's numbered stub); flat industrial colour codes standing in for words only where a word also stands beside them (from the factory catalogue's colour codes, always with a word); the two tickets held at the same exact scale and ground so they compare plate to plate (from the botanical folio's fixed scale); no slider morphing anything (the type specimen declined). All six challengers declined.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
