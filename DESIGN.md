---
name: Kiln
description: A Docker cache replay drawn as the pass of a restaurant kitchen at service, with a range-hood steel header, a brushed stainless ground, thermal tickets hung from a steel rail, heat-lamp amber for fired steps, ballpoint blue for the chef's corrections and danger red for high findings.
colors:
  ground: "#dfe1e1"
  steel: "#8e9596"
  steel-lit: "#c9cecf"
  pass: "#cfd4d4"
  sheet: "#fbfbfa"
  sheet-2: "#f0f1f0"
  paper: "#fffefa"
  rule: "#c4c8c8"
  rule-2: "#dde0e0"
  ink: "#17191a"
  ink-2: "#474d4f"
  ink-3: "#636a6c"
  hood: "#24282b"
  hood-2: "#383e42"
  hood-tint: "#e2e6e8"
  on-hood: "#eef0f0"
  on-hood-2: "#b9c0c3"
  amber: "#d9730d"
  amber-ink: "#9c4f00"
  amber-tint: "#fcefdf"
  pen: "#1f4fb3"
  pen-tint: "#e5ecfa"
  red: "#b3261e"
typography:
  display:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  button:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  label:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  tag:
    fontFamily: "'Barlow', system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.5
  data:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  ticket-small:
    fontFamily: "'Martian Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.hood}"
    textColor: "{colors.on-hood}"
    padding: "8px 24px"
    height: "56px"
  button-bar:
    backgroundColor: "{colors.hood}"
    textColor: "{colors.on-hood}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-bar-hover:
    backgroundColor: "{colors.hood-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-ink-hover:
    backgroundColor: "{colors.hood}"
  button-quiet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-quiet-hover:
    backgroundColor: "{colors.sheet-2}"
  chip:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "32px"
  chip-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  tab:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink-2}"
    height: "44px"
  tab-on:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  pass:
    backgroundColor: "{colors.pass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px 24px 24px"
  ticket:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  ticket-item-held:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    padding: "4px 16px"
  ticket-item-fired:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.data}"
    padding: "4px 16px"
  stamp:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "2px 8px"
  severity-high:
    backgroundColor: "{colors.red}"
    textColor: "{colors.sheet}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  severity-medium:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.tag}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  changed-line:
    backgroundColor: "{colors.pen-tint}"
    textColor: "{colors.pen}"
    typography: "{typography.data}"
---

# Design System: Kiln

## Overview

**Creative North Star: "The Pass at Service"**

Kiln draws a Docker build as a restaurant kitchen at service. The cache is the mise en place, everything prepped and held ready; a commit is an order; a step that reruns is fired from raw. The page is the pass: a brushed-stainless field with a steel rail, and on it one thermal ticket per build of this order, each line item printed either "held" (cached) or "fire" with its seconds (rebuilt). The item where the prep was lost carries a rubber stamp naming why. The corrected Dockerfile hangs beside it as a second ticket for the same order, its moved lines written over in the chef's ballpoint blue.

The world is stainless, paper and print. The shell is a dark range-hood steel band with pale lettering, the work area is pale brushed steel, panels are white sheet with 1px rules, and the tickets are warm thermal paper with a torn top edge, held to a steel rod by a small clip. Words are set in Barlow, a plain grotesque in the manner of kitchen labelling; everything printed from the Dockerfile (steps, paths, line numbers, seconds, counts) is Martian Mono. The interface is dense and operational and re-reads the build as the engineer types. It refuses the category default for build tools: a dark terminal with a scrolling log, green CACHED and red error lines.

Colour is a heat-and-ink vocabulary with three owners. Heat-lamp amber belongs to firing: the band behind a fired line, its seconds, the stamp where the prep was lost, the fire-time bar and the fire time in the verdict. Ballpoint blue belongs to the chef's corrections: the corrected ticket's title, its moved lines, the list of changes and the new lines of the suggested files. Danger red belongs to high findings. Everything else is ink on paper or steel.

**Key Characteristics:**
- Range-hood steel header band; brushed stainless ground; white sheet panels with 1px rules; square corners everywhere.
- The ticket rail: thermal tickets with a torn top edge hung from a steel rod, two side by side at one scale.
- Three owned colours (amber, blue, red), each with one meaning and always beside a word.
- Two fonts with fixed roles: Barlow for every sentence, Martian Mono for everything printed on the ticket.
- Rank carried by weight, rules and the heavy 2px ticket rules, not by size.
- No shadows; no rounded corners; no green.

## Colors

Ink on paper and steel, with heat-lamp amber, ballpoint blue and danger red each owning one meaning.

### Primary
- **Range-Hood Steel** (hood): the header band, the browser theme colour, the global focus outline and the hover fill of ink buttons.
- **Range-Hood Steel, Lit** (hood-2): hover fill of the outlined buttons on the band.
- **Hood Lettering** (on-hood): the wordmark, bar-button text and the focus outline on the band.
- **Hood Lettering, Dim** (on-hood-2): the tagline and the 1px outline of bar buttons.
- **Hood Tint** (hood-tint): text selection, the Examples menu item hover, and a finding lit from an Explain citation.

### Secondary
- **Heat-Lamp Amber** (amber): firing only. The 1px edges of a run of fired lines and the filled part of the fire-time bar.
- **Heat-Lamp Amber Ink** (amber-ink): amber as text and frame: "fire 65s" on a fired line, the 2px stamp frame and its text, and the "Fire time now" value in the verdict when the correction saves time.
- **Heat-Lamp Band** (amber-tint): the background of every fired line on a ticket.

### Tertiary
- **Ballpoint Blue** (pen): the chef's corrections only. The Corrected ticket's title, the text of moved lines and their "corrected" note, the list of changes in the suggested panel, the "new" marker and bold text of new lines in the suggested Dockerfile and .dockerignore.
- **Ballpoint Tint** (pen-tint): the background of new lines in the suggested files.
- **Danger Red** (red): the filled High severity tag only.

### Neutral
- **Stainless Ground** (ground): page background and scrollbar track.
- **Pass Steel** (pass): the field the rail and tickets sit on.
- **Brushed Steel** (steel): the pass border and the lower stop of the rod.
- **Steel, Lit** (steel-lit): the upper stop of the rod and the ticket clip.
- **Sheet** (sheet): every panel, input, chip, the Examples menu, and text on ink and red fills.
- **Sheet, Shaded** (sheet-2): panel title strips, unselected tabs, quiet-button hover, the problems and error boxes.
- **Thermal Paper** (paper): tickets and their torn edge only.
- **Rule** (rule): panel and ticket borders, title-strip rules, the verdict fact divider, tab dividers.
- **Faint Rule** (rule-2): row separators in findings and verdict facts.
- **Ink** (ink): body text, primary buttons, the selected chip, the 2px rules under the ticket head and over its foot, the verdict border, input focus borders, the selected tab's top rule, the problems and error frames.
- **Ink, Second** (ink-2): intros, hints, fact labels, "held", the order line and sequence number, unselected tab text, the Low tag's dashed border.
- **Ink, Third** (ink-3): line numbers, counts, finding numbers, input, chip and quiet-button borders, the dashed tear lines, the rod and clip outlines, skipped stages.

### Named Rules
**The Three Heats Rule.** Amber means a step fired (its band, its seconds, the stamp, the fire-time bar); blue means the chef corrected it; red means a high finding. None of the three appears as decoration, brand colour or hover.

**The Word Beside It Rule.** No colour tells a state alone. A fired line says "fire", a held line says "held", a moved line says "corrected", a new line says "new", a red tag says "High", and a skipped stage says "not on this order".

**The No Green Rule.** Held is drawn in ink on paper. Nothing in Kiln is green, and nothing reads as a terminal's CACHED.

## Typography

**Body Font:** Barlow (with system-ui, sans-serif), weights 400 and 700 loaded.
**Label/Mono Font:** Martian Mono (with ui-monospace, monospace), weights 400 and 700 loaded.

**Character:** A plain, slightly condensed grotesque for every word Kiln writes, set like kitchen labels in bold for titles and actions, against a wide, tall-x-height mono for everything printed from the Dockerfile, so steps, paths and seconds always read as ticket print. Mono sits a step below the text around it. Numerals are tabular throughout.

### Hierarchy
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only.
- **Wordmark** (700, 1.375rem): "Kiln" beside its stroked hearth glyph; the empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles, "The rail", and ticket titles (blue on the Corrected ticket).
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, findings at 80ch, the verdict line at 48ch, the rail intro at 70ch, footer at 90ch.
- **Body Small** (400, 0.9375rem): hints, chips, finding locations, the example story, the rail intro, footer.
- **Button** (700, 0.9375rem, 1): every button; tabs use 1rem.
- **Label** (400, 0.875rem): Examples menu descriptions, the "corrected" note; the stamp is this size at 700; suggested file names are mono 700 at this size.
- **Tag** (700, 0.8125rem): severity tags.
- **Data** (mono 400, 0.8125rem, 1.6): textareas, ticket line items, verdict values (700), suggested-file source, inline code.
- **Ticket Small** (mono, 0.75rem): the tear line with its stage (700), the order line, the sequence number, the reason inside the stamp, line numbers of suggested files; the "new" marker is sans 700 at this size.

### Named Rules
**The Printed On The Ticket Rule.** Anything taken from the Dockerfile or the build (an instruction, path, stage name, line number, seconds, count) is Martian Mono; every sentence Kiln writes is Barlow.

**The Fixed Steps Rule.** Mono never scales fluidly; it sits on 0.75, 0.8125 and 0.875rem. Only the verdict sentence uses clamp().

## Layout

A sticky range-hood header band (min 56px, 8px by 24px padding) holds the wordmark, the tagline and three outlined actions on the right (Examples, Share, Explain), each with a 16px stroke icon. Below it the work area is a 4 to 8 grid capped at 1600px with 24px gutters and padding. Left: Dockerfile (a 380px textarea), the example story, The order (preset chips and the changed-files box), the project files and .dockerignore, then the Share and Explain tabs. Right: the verdict band, the pass with the rail, findings, the suggested files. Panels in a column stack 24px apart.

The verdict band splits 5 to 6: the sentence on the left, four facts on the right in rows split by faint rules. The pass holds the rail: a 10px steel rod spanning the field with 8px overhang each side, and two tickets beneath it in equal columns with a 24px gap, top-aligned so a short ticket hangs short. When there is nothing to correct the rail holds one ticket at most 640px wide. Each ticket line is a three-column row: a 28px right-aligned line number, the instruction, and its state ("held" or "fire Ns") on the right; the stamp and the "corrected" note sit under the instruction.

At 900px and below the work area becomes one column and the column wrappers dissolve: the Dockerfile first, then the example story, then the order, then every reading panel, then the project files and the tabs; the Dockerfile box drops to 300px. At 760px and below the header wraps with the three actions sharing one row, page padding drops to 12px and panel sides to 16px, the verdict stacks its facts under the sentence, the Dockerfile box drops to 220px, and the rail stacks the tickets with 32px between them.

Spacing steps are 4, 8, 12, 16, 24 and 32px (s-1 to s-6). Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; list rows 16px by 24px; ticket heads and feet 12px by 16px; ticket lines 4px by 16px.

### Named Rules
**The Same Plate Rule.** The two tickets hang at the same scale on the same ground, and both fire-time bars are drawn against one scale, the larger cold build, so they compare at a glance.

## Elevation & Depth

Flat. Depth is told by material and rule: stainless ground, pass steel, white sheet, thermal paper, and the heavy 2px ink rules that close a ticket's head and foot. A ticket hangs, it does not float: the clip and rod show how it is held, with no shadow under it. The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, which is a rule, not elevation. The steel rod is the one shaded object, a two-stop fill from lit steel to steel on a 10px bar, because it is a round rod; nothing else carries a gradient.

### Named Rules
**The Hung Not Lifted Rule.** Nothing floats. A surface is promoted by material (paper on steel), a heavier rule or a shaded strip, never by shadow. The Examples menu is a white sheet with a 1px ink border and no shadow.

## Shapes

Square everywhere: panels, inputs, buttons, chips, tags, tickets and the stamp have square corners. Borders are 1px rules on panels, tickets and inputs; 2px ink under the ticket head and over its foot; 2px amber ink around the stamp, which sits rotated by -1deg like a hand stamp. A ticket's top edge is torn: a 6px zigzag of 8px teeth drawn in paper above its border. Stages on a ticket are parted by 1px dashed tear lines in third ink. The clip is a 28 by 22px steel block framed in third ink, centred over each ticket and overlapping the rod. The Low severity tag has a dashed border. The wordmark is a stroked hearth: a pitched outline with a square opening.

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 40px tall, 0 16px padding, 1px border.
- **Bar:** on the hood band, transparent with a dim-lettering outline and a 16px stroke icon; hover fills with lit hood steel; focus outline switches to hood lettering.
- **Ink:** the primary action in a panel (Make a link, Copy, Explain). Ink fill, sheet text; hover turns hood steel.
- **Quiet:** secondary action (Copy beside each suggested file). Third-ink outline on sheet; hover shades to sheet-2.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves.

### Chips (presets)
- **Style:** 32px tall, 0 12px padding, 1px third-ink border on sheet, body-small type.
- **State:** the preset matching the changed-files box is filled ink with sheet text and carries aria-pressed.

### Tabs
Share and Explain sit as two full-width 44px tabs split by a 1px rule. Unselected tabs are shaded sheet in second ink; the selected tab is sheet with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** sheet on the stainless ground.
- **Border:** 1px rule; ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; a count follows in third ink at regular weight.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Textareas:** sheet, 1px third-ink border, 12px padding, data type, vertical resize, no wrap; Dockerfile 380px, file list 180px, changed files and .dockerignore 84px.
- **Text and mono inputs:** 40px tall, 1px third-ink border, 0 12px padding.
- **Focus:** border turns ink, no outline ring.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its mono line number. Errors are ink and bold, never red.

### Navigation
The header band is the only navigation: wordmark home link, tagline (hidden on phones), and the three bar buttons. Examples opens a menu up to 380px wide, a sheet with a 1px ink border; each item is a bold title over a second-ink one-line story, hood-tinted on hover and focus.

### The Rail (signature)
The pass is a pass-steel field with a 1px steel border, headed by "The rail" and a one-line key. Across its top runs the rod; each ticket hangs from it by a clip. A ticket is thermal paper with a torn top edge: a head with its title, the sequence number ("No. 1", "No. 2") at the top right and the order (the changed files) in mono, closed by a 2px ink rule. Each stage opens with a dashed tear line carrying "FROM image AS name" in bold mono, plus "not on this order" when the target skips it (the whole stage then prints in third ink). Held lines print plain with "held" in second ink. Fired lines print on the heat-lamp band with "fire Ns" in bold amber ink, and a run of fired lines is edged top and bottom by 1px amber. The line where the prep was lost carries the stamp: "Prep lost here:" in bold sans and the reason in mono, framed 2px in amber ink and tilted -1deg. On the Corrected ticket the title is blue and moved lines print blue with a "corrected" note. The foot, under a 2px ink rule, totals "Fire time ~Ns of Ns" and draws the fire-time bar: a 10px ink-outlined box as wide as this build's cold time on the shared scale, filled with amber for the share that fires.

### Verdict band
The sentence in display type with a 48ch second-ink line under it, beside four facts (Fire time now, With the corrections, Steps fired, Whole build, no cache) as label and bold mono value; the current fire time is amber ink when the correction saves time.

### Severity tag
A square tag, 1px border, 0.8125rem bold, 1px by 6px padding. High is filled danger red with sheet text; Medium is outlined in ink; Low is outlined and dashed in second ink. Each finding carries a third-ink mono number (F1), the tag, a bold title, the Dockerfile line in mono, the detail and a Fix line; a finding cited from Explain lights in hood tint over 300ms.

### Suggested files
A blue list of the changes, then each file under a mono name with a quiet Copy button: a scrolling table (max 640px) framed in 1px third ink with mono line numbers, a "new" column and the source. New lines take the ballpoint tint with bold blue source and a blue "new" marker.

## Do's and Don'ts

### Do:
- **Do** keep amber for fired steps, their seconds, the stamp and the fire-time bar; blue for the chef's corrections; red for high findings; ink for everything else.
- **Do** print every state as a word beside its colour: "held", "fire Ns", "corrected", "new", "High", "not on this order".
- **Do** set every value from the Dockerfile or the build in Martian Mono at its fixed steps, and every sentence in Barlow.
- **Do** hang both tickets at one scale and draw both fire-time bars against the larger cold build.
- **Do** close a ticket's head and foot with 2px ink rules and part stages with dashed tear lines.
- **Do** order a single column with the Dockerfile first, then the order, then the reading, then the project files and tabs.

### Don't:
- **Don't** draw a dark terminal, a scrolling build log, green CACHED or red error lines.
- **Don't** add shadows or rounded corners to panels, tickets, buttons, chips, tags or inputs; the only gradient is the steel rod's shading.
- **Don't** use red for form errors or the problems list; errors are ink in a bordered box.
- **Don't** use amber or blue as accents, highlights, hover states or brand colour.
- **Don't** scale the mono face fluidly or set either face at weights the build does not load (400 and 700 only).
