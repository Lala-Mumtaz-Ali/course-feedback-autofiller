# FAST Feedback Autofiller

A Chrome extension that fills FAST/NUCES course-feedback forms on
`flexstudent.nu.edu.pk` with one click. Pick a Likert option in the popup
(Strongly Agree → Strongly Disagree) and every radio row on the page is
filled with that option. Open-ended text boxes are filled from
user-saved templates matched by label keyword. **Never auto-submits** —
you always click Submit yourself.

## Build & install

Requires Node 18+ (tested on 24).

```bash
npm install
npm run build
```

The unpacked extension is written to `dist/`.

In Chrome:

1. Open `chrome://extensions`.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select the `dist/` folder.
4. Pin the extension icon to the toolbar.

## Usage

1. Log into `flexstudent.nu.edu.pk` and open a course/lab feedback form.
2. Click the extension icon.
3. Pick the option you want applied to every question (e.g. *Strongly Agree*).
4. Review the form on the page.
5. Click **Submit** yourself when satisfied.

### Text-box templates

Click *Manage templates* in the popup (or open the extension's Options
page) to add canned answers for the open-ended boxes. Each template has:

- **Label contains** — case-insensitive substring matched against the
  text box's heading (e.g. `Course Content`, `Lab Quality`).
- **Text to fill** — what to drop into the matching text box.

The first matching template wins. Boxes with no matching template are
left blank.

## Development

```bash
npm run dev        # Vite + crxjs in watch mode (HMR for popup/options)
npm run typecheck  # tsc --noEmit
npm run icons      # regenerate placeholder PNG icons
```

Replace the placeholder icons in `public/icons/` with real artwork when
you're ready (16 / 48 / 128 px PNGs).

## Project layout

```
src/
  manifest.ts            MV3 manifest (typed via @crxjs/vite-plugin)
  popup/                 Toolbar popup UI
  options/               Settings page (template CRUD)
  content/content.ts     Page-side fill logic
  shared/                LikertOption, message contracts, storage helpers
public/icons/            Generated placeholder PNGs (gitignored or regenerated)
scripts/gen-icons.mjs    PNG generator (runs on prebuild/predev)
```

## Permissions

- `storage` — saves your text-box templates via `chrome.storage.sync`.
- `activeTab` — sends the fill message to the current tab.
- `host_permissions: https://flexstudent.nu.edu.pk/*` — restricts the
  content script to the FAST portal only. The extension does **not**
  run on any other website.

## Notes

- The extension runs entirely in your browser. No data leaves your
  machine; templates sync only across browsers signed into the same
  Google account (standard `chrome.storage.sync` behavior).
- It does not bypass authentication or send anything to FAST's servers
  beyond what the form would normally submit when *you* click Submit.
