# iCleaner

Turns a pasted claims report into a table. It detects the delimiter, finds the table inside the surrounding text, infers each column type and shows what it will do before anything is saved. Results copy as TSV or download as `.tsv` or `.csv`.

## Entry

- `index.html` — the whole app (markup, styles, script).
- `fonts/` — Instrument Sans, Spline Sans Mono, IBM Plex Sans Arabic (woff2, self-hosted).

## Flow

1. Paste (or drop a text file) on the landing sheet.
2. Review the import: delimiter, header, column types, key, new/changed rows.
3. Copy from the Copy bar at the top of the library. It sticks on desktop. Tap a column chip to include it, drag to reorder; the numbers show the copy order. The Columns menu holds presets and the header-row toggle. The download icon gives `.tsv` or `.csv`.

Dropdowns are custom and placed against the viewport, opening upward when there is no room below. They show as bottom sheets on phones. There are no native selects.

## Sample data

The built-in sample and the self-test fixtures are fictional. Names, IDs and phone numbers are generated placeholders. Self-test: `index.html?selftest=1`.

## Export presets

Columns are matched by header label.

| Preset | Columns, in order |
| --- | --- |
| ID · Name · Approval · Claim ID (default for new datasets) | National ID, Patient, Status, Claim ID |
| Claim ID · Name · Approval | Claim ID, Patient, Status |
| All columns | every column |

If a report lacks one of those headers, the presets that need it are hidden and the default falls back to all columns.

## Storage

Data is stored in the browser (IndexedDB); clearing site data removes it. Theme preference is in `localStorage` under `icleaner-theme`.

## Network and install

No network calls to other hosts; fonts and icons are local. Not installable; no service worker.

## Not done

- Preset column matching is tuned to the claims report headers only.
