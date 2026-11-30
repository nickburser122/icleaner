# iCleaner

Turns a pasted claims report into a table. It detects the delimiter, finds the table inside the surrounding text, infers each column type and shows what it will do before anything is saved. Results copy as TSV or download as `.tsv` or `.csv`.

Copied from https://github.com/nickburser122/icleaner.

## Entry

- `index.html` — the whole app (markup, styles, script).
- `fonts/` — Instrument Sans, Spline Sans Mono, IBM Plex Sans Arabic (woff2, self-hosted).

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

- Not deployed.
- Preset column matching is tuned to the claims report headers only.
