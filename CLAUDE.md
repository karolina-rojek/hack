# CLAUDE.md — Xero Research Library Prototype

## Project Overview

This is a **static, no-build, vanilla web prototype** of a research-report library browser for Xero employees. It lets users filter a catalogue of UX/product research reports and generates a ready-to-paste NotebookLM prompt scoped to the active filters.

There are **no dependencies, no package manager, no bundler, no test suite, and no backend**. Everything runs in the browser from plain HTML, CSS, and JavaScript files.

---

## File Structure

```
/
├── index.html   — Self-contained prototype v1 (inline CSS + inline JS, 100 synthetic records)
├── main.js      — Refactored JS for a newer layout iteration (500 synthetic records)
├── styles.css   — External stylesheet companion to the main.js-based layout
└── CLAUDE.md    — This file
```

### File Relationships

- `index.html` is a fully standalone file. Its `<style>` block and `<script>` block are both inline. It does **not** load `main.js` or `styles.css`.
- `main.js` + `styles.css` are the components of a refactored v2 iteration. They are intended to be loaded by a separate HTML shell (not yet committed). Do not mix these with `index.html`.

---

## Architecture

### Application Layout (Three-Panel)

```
┌────────────┬──────────────────────┬──────────────────┐
│  Filters   │   Results Table      │  Generated       │
│  (left)    │   (centre)           │  Prompt (right)  │
└────────────┴──────────────────────┴──────────────────┘
```

Responsive: at ≤1100px the layout collapses to a single column (defined in `styles.css`).

### Data Flow

```
generateData() → DATA (static array)
     ↓
applyFilters() / matchRow()   ← driven by state object
     ↓
renderTable(rows)
renderCount(rows)
renderPrompt(rows) / buildPrompt(rows)
```

All data is **generated at page load** from seeded or random functions — there is no fetch, no localStorage, no persistence.

---

## The Two Implementations

### `index.html` (v1 — self-contained)

| Aspect | Detail |
|---|---|
| Records | 100 (6 seeded examples + 94 random) |
| RNG | `Math.random()` — non-deterministic |
| State shape | `state.filters` — multi-value arrays for selects, strings for text inputs |
| Filter UI | `<select multiple>` for most fields; chip-input for tags |
| Tag chips | Keyboard-driven: press Enter to add a tag chip, click × to remove |
| Prompt output | Generates filter-based system prompt (no source list) |
| Copy button | `navigator.clipboard.writeText` with `alert()` fallback |

**Key functions in `index.html`:**
- `generateReports(count)` — builds the dataset
- `applyFilters()` — master filter + render loop
- `renderTable(rows)`, `renderCount(rows)`, `renderPrompt(rows)` — DOM updates
- `wireEvents()` — attaches all event listeners
- `addChip(v)` — creates a tag chip element
- `init()` — entry point

### `main.js` + `styles.css` (v2 — refactored)

| Aspect | Detail |
|---|---|
| Records | 500 |
| RNG | Seeded LCG (`__seed = 42`) — deterministic, reproducible |
| State shape | Flat `state` object; single-value strings (`'Any'` means unfiltered) except `tags` which is an array |
| Filter UI | Single-select `<select>` for most fields; multi-select for tags |
| Prompt output | Includes a "Potentially relevant sources" list (top 10 matching records) |
| Copy button | `navigator.clipboard` with `fallbackCopy()` + `toast()` notification |

**Key functions in `main.js`:**
- `generateData(count)` — builds the dataset using seeded `rnd()`
- `initFilters()` — populates all `<select>` elements from ENUMS + data-derived values
- `attachEvents()` — event wiring
- `matchRow(r)` — single-record filter predicate
- `render()` — calls `DATA.filter(matchRow)` then `renderTable` + `buildPrompt`
- `renderTable(rows)` — DOM table update (creates `<tr>` elements via `appendChild`)
- `buildPrompt(rows)` — assembles the NotebookLM prompt string
- `toast(msg)` — temporary notification banner
- `fallbackCopy(text)` — `execCommand('copy')` fallback

---

## Domain Data (ENUMS / Constants)

Both files share the same conceptual enum sets:

| Field | Values |
|---|---|
| `status` | Planned, In progress, Completed, Archived, Cancelled |
| `audience` / `absb` | Accountant/Bookkeeper, Small Business, Both, Internal/Staff, Other |
| `region` | UK, AU, NZ, US, Global (+ Other in v2) |
| `role` | Researcher, Designer, PM/Product Manager, Marketer, Analyst, Other |
| `product` | Payroll, NOVA, Accounting, Bank Feeds, Reporting, Expenses, Invoicing, Projects, Practice Tools, Other |
| `requestedBy` / `requester` | Product, Design, Marketing, Research, Leadership, Partner Team, Other |
| `portfolio` | Small Business, Partners (ABs), Platform & Ecosystem, AI/Data, Other |
| `method` | Interviews, Survey, Workshop, Usability Test, Diary Study, Field Study, Secondary Research, Data Analysis, Other |
| `goal` | Understand user needs, Test concept/Test a concept, Explore opportunity, Measure satisfaction, Validate assumptions, Other |

Note: field naming differs slightly between v1 and v2 (e.g., `absb` vs `audience`, `requester` vs `requestedBy`).

---

## Styling Conventions

### CSS Custom Properties

**`index.html` (inline styles):**
```css
--xero-blue: #0077c8
--xero-blue-600: #0062a3
--xero-blue-050: #e6f4fb
--ink-900 through --ink-100   /* grey scale */
```

**`styles.css` (v2):**
```css
--brand: #13B5EA       /* Xero blue */
--brand-600: #0ea3d1
--ink: #0a2540
--muted: #6b7a90
--bg: #f7fafc
--panel: #ffffff
--border: #e5edf3
```

### Status Badges (v1 only — `index.html`)

```
.b-completed  green
.b-progress   amber
.b-planned    blue
.b-archived   grey
.b-cancelled  red
```

### Grid Layout

Both versions use CSS Grid (`grid-template-columns: 280-300px 1fr 380px`) for the three-panel layout.

---

## Generated NotebookLM Prompt

The prompt panel is a core feature. It generates a system-instruction prompt for NotebookLM that scopes responses to Xero's research collection based on the active filters.

**Prompt structure:**
1. Role instruction ("Serve as a conversational research assistant for Xero employees…")
2. Active filter summary
3. Behavioural rules (source citation, multi-source prioritisation, Slack fallback)
4. (v2 only) Top 10 matching report titles and dates

The prompt is read-only in the UI and is copied to clipboard by the user.

---

## Development Workflow

Since this is a zero-build project:

1. **Edit** any of the three files directly.
2. **Open** `index.html` in a browser (file:// works; no server needed).
3. **Test** by interacting with filters and verifying the table and prompt update correctly.

There is no lint step, no formatter config, and no test runner.

### Git Workflow

- Default branch: `master`
- Feature work should use `claude/<description>` branches
- Commit directly; there are no pre-commit hooks

---

## Key Conventions to Follow

1. **No frameworks.** Keep everything in vanilla JS/CSS/HTML. Do not introduce React, Vue, or any npm dependencies.
2. **No build step.** Files must work when opened directly in a browser.
3. **Keep v1 and v2 separate.** Do not mix `main.js`/`styles.css` logic into `index.html`.
4. **Deterministic data in v2.** The LCG seeded RNG in `main.js` (`__seed = 42`) keeps records consistent across refreshes — preserve this if modifying `generateData`.
5. **ENUMS as source of truth.** Filter option lists are defined in `ENUMS`/constant arrays at the top of each file. Update those arrays when adding new categories, not the HTML directly.
6. **State object is the single source of truth.** Never read filter values directly from DOM elements during render; always read from `state`.
7. **Accessibility.** Multi-select controls use native `<select multiple>`. Tag chips use `aria-label` on remove buttons. Maintain these where possible.
8. **Xero brand colours.** Use CSS variables (`--brand`, `--xero-blue`) rather than hardcoded hex values when adding new UI elements.
9. **No persistence.** Do not add localStorage, cookies, or any server calls. The prototype is intentionally stateless.
10. **Prompt text is read-only.** The `<textarea id="prompt">` / `<textarea id="promptText">` is always `readonly`. Users copy it; they do not edit it.

---

## Gotchas

- **`ENUMS` is declared after `generateData()` in `main.js`** (lines 30–76). The `generateData` function references `ENUMS` at call time, not definition time, so this works — but do not move the `generateData(500)` call above the `ENUMS` declaration.
- **`index.html` uses `Math.random()`** so every page refresh produces a different dataset. This is intentional for the v1 prototype.
- **Tag filtering uses AND logic** (all selected tags must be present on a record), not OR.
- **Global search in v1** concatenates `title + owner + productOwner + tags + product + region`. In v2 it uses `title + owner + product + method + goal + tags`.
- **`styles.css`** applies to a v2 HTML shell that does not yet exist in this repository. It is not consumed by `index.html`.
