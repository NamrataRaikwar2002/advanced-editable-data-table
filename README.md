# Advanced Editable Data Table

A high-performance editable data table built with React + Material UI, capable of handling 10,000+ rows.

## Tech Stack

- **React 19** — UI library
- **Material UI (MUI) v9** — component library and styling
- **react-virtualized** — virtual scrolling (`List` + `AutoSizer`)
- **Vite** — build tool and dev server

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.


```

## Features

- **Inline editing** — click the ✏ edit icon on any row to edit text and numeric fields
- **Save / Cancel / Undo** — per-row actions; Save writes changes, Cancel discards them, Undo restores the original value
- **Unsaved changes tracking** — saved rows are highlighted in amber; a "Save All" button commits all pending changes; navigating away triggers a browser warning
- **Virtual scrolling** — uses `react-virtualized` (`List` + `AutoSizer`) to render only visible rows, keeping 10,000+ rows smooth
- **Pagination** — configurable page sizes (25 / 50 / 100 / 200) as a complement to virtual scroll
- **Multi-column sorting** — click any column header to toggle asc/desc sort
- **Per-column filtering** — text inputs filter each column independently; "Clear Filters" resets all
- **CSV export** — exports the current filtered + sorted dataset (not just the current page)

## Approach & Decisions

| Decision | Reason |
|---|---|
| `useReducer` + Context | Centralised, predictable state management without Redux overhead |
| `react-virtualized` `List` | Renders only visible rows — O(1) DOM nodes regardless of dataset size |
| `draftValues` scratchpad | Real `rows` array is never mutated during editing — changes only written on Save |
| `history` object | Stores original row before edit starts — enables Undo after Save |
| `unsavedIds` Set | Tracks which rows are saved but not committed — drives amber highlight and Undo button visibility |
| Data generated client-side | Avoids needing a backend; `generateData(10000)` runs once on context init |
| MUI `TableSortLabel` | Accessible sort indicators with built-in arrow icons, zero custom CSS |
| `beforeunload` event | Warns user before closing/refreshing tab when unsaved changes exist |
| `useMemo` for filter/sort/paginate | Each step only recomputes when its own dependencies change |
| `useCallback` for `rowRenderer` | Stable function reference prevents react-virtualized from remounting all rows on every state change |

## State Shape

```js
{
  rows: [...],          // 10,000 row array — source of truth
  editingRowId: null,   // id of row currently being edited
  draftValues: {},      // live copy of row being typed into
  history: {},          // { rowId: originalRow } — for undo
  unsavedIds: Set()     // row ids saved but not yet committed
}
```

## Data Pipeline

```
rows (10,000)
  ↓ filtered    — rows matching all active filter inputs
  ↓ sorted      — filtered rows sorted by selected column asc/desc
  ↓ paginated   — current page slice (e.g. rows 0–49 for page 0)
  ↓ List        — react-virtualized renders only visible rows in viewport
```

## Known Limitations

- One row editable at a time (single active edit)
- No column reordering or resizing
- CSV export includes all filtered rows, not just the current page
- Row heights are fixed (52px) — dynamic height rows would require `CellMeasurer` from react-virtualized
