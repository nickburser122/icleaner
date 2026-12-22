# iCleaner

Turns a pasted claims report into a table. It detects the delimiter, finds the table inside the surrounding text, infers each column type and shows what it will do before anything is saved. Results copy as TSV or download as `.tsv` or `.csv`.

## Finish and performance

The look is fired clay: `clay.css` loads last and sets the final palette, surfaces and motion on top of the earlier theme files. Each screen has one solid terracotta slab holding its main action: the paste card, the import bar in the review, and the copy bar in the library. The landing artwork is three clay bars drawn in CSS (the logo in three dimensions). They sit untidy, then straighten when a report is pasted, a file is dragged in or the pointer is over them. On import, browsers with View Transitions turn the review's import bar into the copy bar. A successful copy sends one terracotta sweep down the table. Remove the `clay.css` link to return to the previous theme colours; the landing artwork needs `clay.css`. The supplied upstream fonts are bundled locally; Latin faces use optional display to avoid late text shifts. The worker and fallback skip absent delimiter candidates and use a simple split path for unquoted LF input without nonbreaking spaces. Other input retains the original parser. Line counting no longer builds an array of lines. Storage and import approval are unchanged.

Prior version preview checks (not rerun for this revision): sample review detected 12 rows and 12 columns; a synthetic CSV returned 10,001 records including its header. Field Core Web Vitals remain to be measured on the production origin.

## Entry

- `index.html` — the app and import workflow.
- `worker.js` — dedicated Web Worker for off-thread record splitting and delimiter sniffing, with automatic inline-blob and main-thread yielding fallbacks.
- `claims-view.js` and `claims-view.css` — claim-status translation, presets and view controls.
- `clay.css` — the current visual layer, loaded last. Its light and dark colours override the palette in `theme-terracotta.css`.
- `theme-terracotta.css` — the base theme: control sizing, layout areas, the Filters and Sort panels, and fallback colours for browsers without `light-dark()`. The favicon uses three terracotta tones.
- `polish.css` — the motion and finish layer, loaded between the theme and `clay.css`. It only adds animations, transitions and press/hover feedback; it changes no layout, colour token or size. Remove its `<link>` in `index.html` to turn the whole layer off.
- Upstream: [nickburser122/icleaner](https://github.com/nickburser122/icleaner), copied at commit `1c9fdb2`. This copy is in the project preview; no live URL was published.
- Production files only: `index.html`, `worker.js`, `claims-view.js`, `claims-view.css`, `theme-terracotta.css`, `polish.css`, `clay.css` and `fonts/`. `worker.js` is required: `index.html` starts it with `new Worker('worker.js')` for off-thread splitting and sniffing, and falls back to inline-blob or main-thread work if it is missing. Ship it or the app loses that fast path. The upstream `_check-*.html` pages, `_check-table.js` and `_src/` are not included, so the check pages named below exist only upstream.
- `fonts/` — Instrument Sans, Spline Sans Mono, IBM Plex Sans Arabic (woff2, self-hosted).

## Flow

Shortcuts: pasting into an empty box opens the review straight away. Pasting two or more lines anywhere on the page, outside a text field, does the same and targets the open dataset; if the columns do not fit it, the review switches to a new dataset. The Import button has focus when the review opens, so Enter imports, and it states how many rows will be saved. With no text selected, Ctrl/⌘ C in the library copies the rows shown. Ctrl/⌘ Enter in a paste box opens the review.

1. Paste (or drop a text file) on the landing sheet.
2. Review the import: delimiter, header, column types, key, new/changed rows. The review sheet keeps its title and the Import/Cancel bar fixed and scrolls only the middle, so the buttons stay on screen for any row or column count. The preview shows the first 10 rows with a count of the total. Selected Key checkboxes use the terracotta theme in light and dark mode, and so do the Settings and Filters checkboxes. Sheet and dropdown heights fall back to the small viewport unit (`svh`) where supported, so on phones they never extend under the browser toolbar. Nested scrollers — the data table, the review preview and the dropdown sheets — use `overscroll-behavior:contain` so scrolling them to the end does not pull the page behind them.
   The data table scrolls horizontally when the visible columns are wider than the screen. A soft gradient fades the edge where more columns continue, and only on that side, so a wide table reads as "scroll for more" instead of a column chopped at the border. The fade turns off at each end. Check page: `_check-edge.html`.
3. Copy from the Copy bar at the top of the library. It sticks on desktop. Tap a column chip to include it, drag to reorder; the numbers show the copy order. The Columns menu holds presets and the header-row toggle. Settings groups all four default-preset choices with the new-dataset and current-dataset header switches. New datasets omit the header by default. The download icon gives `.tsv` or `.csv`.

The header action group ends with a small uppercase `LITE ↗` pill that opens the stripped-down Lite edition at `https://icleaner-lite.vercel.app/` in a new tab. It carries the existing `.btn.quiet.sm` surface for the border, background and hover treatment, and `.btn.lite` restates `border-radius:999px` plus `min-height` explicitly: `.btn.sm` sets `border-radius:9px` at a higher specificity than the theme's pill radius, so without that restatement the link would render as a rounded rectangle instead of matching the theme and settings controls. It shrinks with them at the `min-width:760px` breakpoint.

Dropdowns are custom and placed against the viewport, opening upward when there is no room below. They show as bottom sheets on phones. The header’s Theme dropdown is icon-only: a monitor for System, a sun for Light and a moon for Dark. The button shows the icon of the current mode, a sliding marker shows the selection, and System follows your device’s appearance setting. It opens as a small anchored menu on phones too.

The header mark animates on startup only; the favicon is static. Theme changes use a 185 ms cross-fade where View Transitions are available. Filters and Sort open in 185 ms and dismiss in 125 ms. Clicking the backdrop cancels edits. Apply saves the view state and gives the browser a chance to paint the dismissal before rebuilding the table. Both OS and in-app reduced motion are respected. Next: check repeated interactions on touch devices and measure INP, LCP and CLS against the previous release.

## View controls

New claims datasets start with Status sorted A–Z, Pending hidden, and claim-status translation on. **Pending hidden · Show** reveals the excluded rows without changing other filters. **Filters** lets you search and select multiple values, including blanks, in any column. Values in the same column match as OR; conditions across columns match as AND. Hide Pending and a Pending value in the Status filter cannot both be on: ticking a Pending value turns Hide Pending off, and turning Hide Pending on removes Pending values from the Status filter. A saved filter value that no longer exists in the data is listed with a count of 0 so it can be unticked. **Sort** opens a side panel built like Filters, with as many sort levels as you need. Each level has its own ascending/descending switch, with labels that match the column type (A → Z, 1 → 9, Oldest first, Shortest). Drag the grip, use the up/down buttons, or press arrow keys on the grip to change the order. Add a level from the searchable column list, which includes hidden columns. Changes only take effect when you press Apply sort; Cancel throws them away. The table headers show an arrow on every sorted column and a priority number when more than one level is active. Shift-click a header to add a level from the table. On desktop the Filters and Sort panels slide in and fade together. Check pages: `_check-sort.html` (builds two levels), `_check-sort-apply.html` (applies them and reads back the headers and footer), `_check-sort-table.html` (header-to-cell alignment before and after a horizontal scroll; on phones, card overflow).

The search box, the Filters and Sort buttons and the filter chips share one row above the table and all render at the same 44px height, so they sit on one baseline. The desktop rule in `index.html` sets `.chip,.dd-btn` to 38px; the theme sets the search box, the Filters button and the chips back to 44px, so the Sort button is included in that 44px rule too — otherwise it alone stays 38px and looks misaligned next to the others. The filter bar also has no top padding, so its row starts level with the search box. The chips wrap onto more lines as the window narrows, so the search box and filter bar are top-aligned with each other rather than vertically centred against the whole wrapped block; that keeps the search box next to the first line of chips at every width instead of drifting down as chips wrap. Check page: `_check-align.html` (measures the offset between the search box and the first chip from 760 to 1280px).

Filter value rows are a fixed 45px tall with explicit line heights on the label and the original-wording line. Without that, a two-line row measured 44px on the first layout pass and then 45px about a second later, so the list visibly grew the first time Filters was opened. The height is now identical from the first paint. Values whose rows are already in the DOM are reused when switching columns, so only new rows are created.

**Translate claim status** switches between the source wording and the four Arabic status labels: Pending → قيد الانتظار, Approved → موافقة, Follow ST Protocol → يتم اتباع البروتوكول, Rejected → رفض. “Under Review” and variants such as “In Review” and “Under Medical Review” count as Pending, so they are hidden until Pending rows are shown. Other recognized variants include “Awaiting decision”, “Approval granted”, and “Claim denied”. Approved and Rejected are matched by rule rather than by a fixed list, because the source report's wording is not under our control. Approved covers approved, accepted, authorised, granted, cleared, passed and allowed; Rejected covers rejected, denied, declined, refused, disapproved, disallowed, turned down and the “not approved / not authorised / not covered” forms, plus Arabic forms of both. Each may carry lead-in words (“has been”, “fully”, “finally”), a source or date after an approval (“Approved by payer on 12/03/2026”) and a reason after a rejection (“Rejected - missing documents”). A cell holding several terms (“Rejected / Denied”, “Approved, Accepted”) is read when all of them agree. Wording that mixes outcomes or qualifies them (“Approved / Rejected”, “Rejected, later approved”, “Partially approved”, “Approved after review”) is left alone. Unknown or ambiguous wording is kept as supplied. Translation applies to the view, copy and downloads, not to stored rows or other columns. Status sorting uses canonical English labels. The order only changes with translation for Follow ST Protocol rows, which sort with Rejected while the switch below is on, with translation on or off.

**Show Follow ST Protocol as رفض** (Settings → Copy & claim status) is on by default, for new and existing datasets. While it is on, Follow ST Protocol results read رفض in the table, cards, row detail, search, the import preview, copy and downloads, take the Rejected colour and sort with Rejected. Turn it off to get يتم اتباع البروتوكول back. It applies to every Copy preset, is saved per dataset as `protocolAsRejected`, does not depend on translation, and is reset by Restore translation. With translation off, those rows read Rejected and every other status keeps its source wording. Stored rows keep the source wording, and the Filters panel still lists the two source values separately with the original wording underneath. Check page: `_check-protocol.html`.

**Restore defaults** restores translation, sorting and filters separately or together without deleting any rows. **Clear all data** opens an in-app confirmation before deleting local datasets. Settings contains the new-dataset preset and header preferences, the current-dataset header switch, translation and the Follow ST Protocol switch for the active dataset, and optional filter shortcuts.

## Sample data

The built-in sample and the self-test fixtures are fictional. Names, IDs and phone numbers are generated placeholders. Self-test: `index.html?selftest=1`.

## Verification

Clay revision: all 27 built-in checks passed. A scripted run of sample, review, import and paste-anywhere completed without app errors, and the landing (desktop, phone), review (desktop) and library (desktop, phone, dark desktop) were viewed. Not checked: the import and copy animations in motion, native keyboard paste and copy, Safari and Firefox, and real phones.

Earlier revision: all 27 built-in checks passed, including all four default presets, no-header defaults, optional headers, and preservation of existing dataset settings. Nine additional browser checks passed for Settings/Columns synchronization, preset selection, and exported header behavior. Desktop and mobile landing pages and the Settings drawer were visually verified. No public deployment was performed.

## Export presets

Columns are matched by header label.

| Preset | Columns, in order |
| --- | --- |
| ID · Status (default for new datasets) | National ID if available, otherwise a matching ID or Claim ID; then Status |
| ID · Name · Approval · Claim ID | National ID, Patient, Status, Claim ID |
| Claim ID · Name · Approval | Claim ID, Patient, Status |
| All columns | every column |

Presets that need missing headers are hidden in the Columns menu. Settings → Copy & claim status → Default preset for new datasets offers all four presets in one dropdown. If the chosen preset does not match a new report, iCleaner uses ID · Name · Approval · Claim ID when it matches, or All columns otherwise. The setting does not change saved Copy selections.

New datasets omit the header from copy and downloads by default. **Include header row by default** changes that behavior for future datasets only. **Include header row for this dataset** changes the open dataset and stays synchronized with the existing Columns → Include header row option. Existing saved datasets retain their header preference, including datasets saved before this setting was added.

## Storage

Datasets, raw rows, and per-dataset view settings are stored in the browser's existing `icleaner` IndexedDB database. The theme, new-dataset preset, new-dataset header default, and Reduce motion setting are in `localStorage` under `icleaner-theme`, `icleaner-default-preset`, `icleaner-header-default`, and `icleaner-motion`. The legacy `icleaner-id-status-default` preference is read as a fallback when no new preset preference exists. Browser storage is scoped to the original site origin; copying the project does not move saved records between origins.

## Network and install

No network calls to other hosts; fonts and icons are local. Not installable; no service worker.

## Performance

The landing heading is the Largest Contentful Paint element. Three things keep it early:

- The app script no longer runs before the first paint. It sits in the page as inert text (`<script type="text/plain" id="appSrc">`) and a small loader at the end of `index.html` loads `claims-view.js` and then runs the app right after the first frame. The order of the two scripts is unchanged. If the tab is opened in the background the app starts immediately.
- The heading slides in without a fade, so it is fully opaque in the first frame. The other hero elements still fade and rise.
- Only the heading font is preloaded at `fetchpriority="high"`. The monospace font and `claims-view.js` are preloaded at low priority so they do not compete with the stylesheets.
- `theme-terracotta.css` refines button alignment, small-screen spacing and touch targets. Visual checks across devices remain pending.
- Metric-matched `@font-face` fallback (`Instrument Sans Fallback`) and CSS containment (`contain: layout style`) on `.top` and `.sheet` prevent layout shifts during font swap and interaction.

Not measured with Lighthouse in this project; re-run it on the published URL to confirm the number.

Pastes of 24,000 characters or more are split and delimiter-sniffed in `worker.js` (dedicated Web Worker). If the external worker cannot start (for example under `file://` or strict CSP), it falls back to an inline Blob worker, and if workers are unavailable, blocked, fail, or `?noworker=1` is set, it falls back to a yielding main-thread path (`scheduler.yield` / `setTimeout(0)`) so interactions stay responsive. `openReview` also yields before heavy analysis to keep INP low. Split results are cached per paste, so changing the header, key or column types does not re-parse the text.

The table renders only the rows in view and pads the rest with spacer rows, so row height is the coordinate system for scrolling. Row height is defined once in CSS (`--rowh` for table rows, `--cardh` for phone cards) and `ROW_H` / `CARD_H` read it from there, so the two can no longer disagree. They are re-read on load, on resize and after fonts load. This matters because a mismatch makes every row drift a few pixels and the error compounds into visible jumping while scrolling, and can put the last rows out of reach. Check page: `_check-scroll.html` (1,200 rows; reports row height versus measured pitch and the drift after scrolling five rows back).

## Not done
- Preset and claim-status column matching are tuned to claims-report headers. New status wording can be added to the local matcher without changing stored data.
