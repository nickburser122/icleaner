# iCleaner 
## Files
- `theme-terracotta.css` — the whole new look, loaded last in `index.html`. Remove that one `<link>` line to go back to the old look.
- `index.html` — upstream app, plus 2 edits: the stylesheet link and the `theme-color`.
- `claims-view.js`, `fonts/` — unchanged from upstream.

## Design
- Palette: terracotta accent (#BD5A36) on cream paper, with apricot, rose-clay, dusk plum and olive tones. There's a matching dark theme ("fired clay at dusk").
- Rounded capsule controls, a floating top bar, and a warm Copy card that is the main action.
- Library layout: title with view actions on the right, then Copy, then search with the Filters button and filter chips on one row, then the table.
- Filters open as a side panel on desktop with the table still visible behind it, and as a bottom sheet on phones. Column chips sit at the top, values below. Quick switches are in their own strip, and Apply stays pinned at the bottom.
- Settings: grouped cards. Defaults is the first, highlighted card and the danger zone comes last.

## Storage
Unchanged: IndexedDB `icleaner`, localStorage `icleaner-theme` and `icleaner-id-status-default`.
