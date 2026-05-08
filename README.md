# FAST Feedback Autofiller

A Chrome extension that fills FAST/NUCES course-feedback forms on
`flexstudent.nu.edu.pk` with one click. Pick a Likert option in the popup
(Strongly Agree → Strongly Disagree) and every radio row on the page is
filled with that option. Open-ended text boxes are filled from
user-saved templates matched by label keyword. **Never auto-submits** —
you always click Submit yourself.

> 👉 **Install page (start here):**
> [lala-mumtaz-ali.github.io/course-feedback-autofiller](https://lala-mumtaz-ali.github.io/course-feedback-autofiller/)

---

## Install (for users)

You don't need to build anything. Follow these five steps:

### 1. Download the latest release

Open the **[latest release page](https://github.com/Lala-Mumtaz-Ali/course-feedback-autofiller/releases/latest)**
and download the file named
`course-feedback-autofiller-vX.Y.Z.zip` (under **Assets**).

### 2. Extract the zip

Right-click the downloaded zip and choose **Extract All…** (Windows) or
double-click it (macOS) to get a folder. Put it somewhere you won't
accidentally delete — for example, your Documents or Desktop. Chrome
loads the extension from this folder, so it has to stay where you put it.

### 3. Open Chrome's extensions page

Type this in your address bar and press Enter:

```
chrome://extensions
```

### 4. Turn on Developer mode

Top-right of the extensions page — flip the **Developer mode** toggle to
**On**. A new toolbar will appear with **Load unpacked**, **Pack
extension**, and **Update** buttons.

### 5. Load the extension

Click **Load unpacked**, then select the folder you extracted in step 2
(the one that contains `manifest.json` directly inside it — not its
parent). The extension appears in the list and the icon shows up in
Chrome's toolbar. Click the puzzle-piece icon and **pin** it for easy
access.

You're done. ✅

---

## How to use it

1. Log into [flexstudent.nu.edu.pk](https://flexstudent.nu.edu.pk) and
   open a course or lab feedback form.
2. Click the extension icon in the toolbar.
3. Pick the option you want applied to every question — e.g. *Strongly
   Agree*.
4. The popup shows how many radios were filled. Scroll the form to
   confirm.
5. Review the form, then click **Submit** on the page yourself when
   you're happy.

### Optional: text-box templates

The form has a few open-ended boxes (Course Content, Lab Quality, etc.).
Click **⚙ Manage templates** in the popup to save canned answers. Each
template has:

- **Label contains** — a case-insensitive keyword that should appear in
  the box's heading (e.g. `Course Content`, `Lab`, `Assignment`).
- **Text to fill** — what to drop into the matching text box.

The first matching template wins. Boxes with no matching template are
left blank. Ticking the *Also fill text boxes* checkbox in the popup
applies these on the next fill.

---

## Common questions

**Why does Chrome show "Disable developer mode extensions" every now
and then?**
That's a normal warning Chrome shows for any extension installed
outside the Chrome Web Store. Just click *Cancel* / dismiss it. The
extension keeps working.

**Can I use this on mobile?**
No. Mobile Chrome doesn't support extensions. On Android, *Kiwi
Browser* supports Chrome extensions, but it isn't officially supported
here.

**Is this safe? Does it send my answers anywhere?**
The extension only runs on `flexstudent.nu.edu.pk`. It does not bypass
authentication, scrape data, or send anything to a server. Your saved
templates sync via `chrome.storage.sync` across Chrome installs signed
into the same Google account — that's the only data leaving your local
machine, and it stays inside Google's storage for your account.

**Does it auto-submit my feedback?**
Never. Filling and submitting are intentionally separate. You always
click Submit yourself.

**It filled the radios but not the text boxes — what's wrong?**
Open templates settings (⚙ in the popup) and confirm a template's
*Label contains* keyword actually appears in the heading of that text
box. The match is a case-insensitive substring of the heading text.

---

## Build from source (for developers)

> Skip this section if you only want to use the extension.

Requires Node 18+ (tested on 24).

```bash
npm install
npm run build
```

The unpacked extension is written to `dist/`. Load that folder via
*Load unpacked* in `chrome://extensions`.

### Development scripts

```bash
npm run dev        # Vite + crxjs in watch mode (HMR for popup/options)
npm run typecheck  # tsc --noEmit
npm run icons      # regenerate placeholder PNG icons
```

Replace the placeholder icons in `public/icons/` with real artwork when
you're ready (16 / 48 / 128 px PNGs).

### Releases

Pushing a tag `vX.Y.Z` triggers `.github/workflows/release.yml`, which
builds the extension, packs it into
`course-feedback-autofiller-vX.Y.Z.zip`, and creates a GitHub release
with the zip attached. Example:

```bash
git tag v0.1.1
git push origin v0.1.1
```

### Project layout

```
src/
  manifest.ts            MV3 manifest (typed via @crxjs/vite-plugin)
  popup/                 Toolbar popup UI
  options/               Settings page (template CRUD)
  content/content.ts     Page-side fill logic
  shared/                LikertOption, message contracts, storage helpers
public/icons/            Generated placeholder PNGs (gitignored)
scripts/gen-icons.mjs    PNG generator (runs on prebuild/predev)
docs/                    GitHub Pages install site
.github/workflows/       Release workflow
```

### Permissions used

- `storage` — saves your text-box templates via `chrome.storage.sync`.
- `activeTab` — sends the fill message to the current tab.
- `host_permissions: https://flexstudent.nu.edu.pk/*` — the content
  script only runs on the FAST portal.

---

## License

MIT — see [LICENSE](./LICENSE).
