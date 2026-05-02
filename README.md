# google-form-autofill

Auto-fill any multi-page **Google Form** from an **Excel (.xlsx) or CSV** file using [Playwright](https://playwright.dev/).  
Supports text inputs, radio buttons, Likert scales, and the Google Forms **"Other"** option.

---

## Features

- Reads rows from `.xlsx` or `.csv` — one submission per row
- Handles **multi-page** Google Forms (Next → Next → Submit)
- Handles all common field types:
  - Short text input
  - Radio buttons (exact value match)
  - Likert / rating scale (numeric score → radio index)
  - "Other response" text input
- Opens a **visible browser** so you can watch every fill (configurable)
- Fresh browser context per row (no cookies / session bleed)
- Skips blank/legend rows automatically

---

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/YOUR_USERNAME/google-form-autofill
cd google-form-autofill
npm install
npx playwright install chromium

# 2. Configure
cp config.example.js config.js
# Edit config.js with your form URL, data file path, and field mappings

# 3. Run
npm start
```

---

## Configuration

All form-specific settings live in **`config.js`** (gitignored — never committed).  
Use `config.example.js` as your starting template.

### Key settings

| Key | Description |
|---|---|
| `formUrl` | Your Google Form `viewform` URL |
| `dataFile` | Path to your `.xlsx` or `.csv` file |
| `startRow` | First data row to submit (1-based; row 1 = header) |
| `endRow` | Last data row to submit |
| `headless` | `false` = visible browser, `true` = silent |
| `slowMo` | Milliseconds between actions (0 = fastest, 500 = watchable) |
| `page1Fields` | Array describing Page 1 fields (see below) |
| `page2Questions` | Array of Likert-scale questions on Page 2 |

### Field types

```js
// Short text input
{ col: 'Name', questionText: 'Full Name', type: 'text' }

// Radio button (Excel value must match form option exactly)
{ col: 'City', questionText: 'City', type: 'radio' }

// Radio with value normalization (e.g. form uses lowercase)
{
  col: 'Education', questionText: 'Educational Qualification', type: 'radio',
  normalize: (val) => val.trim().toLowerCase(),
}

// Radio with "Other" option support
{ col: 'Department', questionText: 'Department', type: 'radio', otherValue: 'Other' }
```

### Likert scale questions

```js
page2Questions: [
  { col: 'Q1: Some statement', text: 'unique words from that question in form' },
  { col: 'Q2: Another statement', text: 'unique words' },
]
```

Score `1` clicks the **1st** radio option, `2` clicks the **2nd**, and so on —  
regardless of how the form labels them ("Strongly agree", "SA", emojis, etc.).

---

## How to find your form's field identifiers

1. Open your Google Form in a browser
2. Open DevTools → Console and run:
   ```js
   copy(JSON.stringify(FB_PUBLIC_LOAD_DATA_, null, 2))
   ```
3. Paste into a text editor — you'll see every question label and entry ID

Or save the form page as HTML and search for `FB_PUBLIC_LOAD_DATA_`.

---

## What goes in `.gitignore`

The included `.gitignore` excludes:

```
config.js        ← your real form URL + file paths
*.xlsx / *.csv   ← respondent data
FORM*.html       ← saved form snapshots
node_modules/
```

**Never commit real survey data or personal information.**

---

## Limitations / things that need manual mapping

| Thing | Why it's form-specific |
|---|---|
| `questionText` snippets | Must match text rendered inside each question block |
| `normalize` functions | Each form may store option values differently (case, spacing) |
| Number of pages | Hard-coded as Page 1 → Next → Page 2 → Submit |
| Dropdown / checkbox | Not yet implemented (PRs welcome) |

---

## Tech stack

- [Playwright](https://playwright.dev/) — browser automation
- [xlsx](https://github.com/SheetJS/sheetjs) — Excel file reading
- [csv-parse](https://csv.js.org/parse/) — CSV file reading

---

## License

MIT
