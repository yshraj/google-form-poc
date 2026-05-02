// ── Example config — copy this to config.js and fill in your values ──────────
// See README.md for full setup instructions.

module.exports = {
  formUrl:  'https://docs.google.com/forms/d/e/YOUR_FORM_ID/viewform',
  dataFile: './data.xlsx',   // or data.csv
  startRow: 2,               // 1-based; row 1 = header
  endRow:   100,

  headless: false,
  slowMo:   500,

  // ── Page 1 fields ─────────────────────────────────────────────────────────
  // Tip: open your form HTML → search FB_PUBLIC_LOAD_DATA_ to see all field labels.
  // type options: "text" | "radio" | "radio-other" (for Google Forms "Other" option)
  page1Fields: [
    {
      col:          'Name',           // Excel column header
      questionText: 'Full Name',      // partial text visible inside the question block
      type:         'text',
    },
    {
      col:          'City',
      questionText: 'City',
      type:         'radio',
      // optional: normalize Excel value before matching form option
      // normalize: (val) => val.trim().toLowerCase(),
    },
    {
      col:          'Department',
      questionText: 'Department',
      type:         'radio',
      otherValue:   'Other',          // if Excel value equals this, use "Other response" flow
    },
  ],

  // ── Page 2: Likert / rating questions (numeric score → radio index) ───────
  // Score 1 = first radio option, 2 = second, etc.
  // Works for any scale (1–5, 1–7, …) as long as options are in ascending order.
  page2Questions: [
    { col: 'Q1: Some statement here', text: 'unique words from that question' },
    { col: 'Q2: Another statement',   text: 'unique words from that question' },
  ],
};
