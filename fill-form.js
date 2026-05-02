const { chromium } = require('playwright');
const XLSX         = require('xlsx');
const cfg          = require('./config');

const Q    = (page, text) => page.locator('[jsmodel="CP1oW"]').filter({ hasText: text }).first();
const wait = (ms)         => new Promise(r => setTimeout(r, ms));

async function fillPage1(page, record) {
  for (const field of cfg.page1Fields) {
    const val = field.normalize ? field.normalize(record[field.col]) : record[field.col];
    const block = Q(page, field.questionText);

    if (field.type === 'text') {
      await block.locator('input.whsOnd').fill(val);

    } else if (field.type === 'radio') {
      if (field.otherValue && record[field.col] === field.otherValue) {
        // "Other response" special flow
        await block.locator('[aria-label="Other response"]').click();
        await page.waitForTimeout(300);
        await block.locator('input[aria-label="Other response"]').fill(field.otherValue);
      } else {
        await block.locator(`[data-value="${val}"]`).click();
      }
    }
    await page.waitForTimeout(400);
  }
}

async function fillPage2(page, record) {
  for (const { col, text } of cfg.page2Questions) {
    const score = parseInt(record[col], 10);
    await Q(page, text).locator('[role="radio"]').nth(score - 1).click();
    await page.waitForTimeout(350);
  }
}

async function fillForm(page, record) {
  await page.goto(cfg.formUrl, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(2000);

  await fillPage1(page, record);

  await page.getByRole('button', { name: /next/i }).click();
  await page.waitForTimeout(2000);

  await fillPage2(page, record);

  await page.getByRole('button', { name: /submit/i }).click();
  await page.waitForTimeout(2500);
}

async function main() {
  // ── Load data ──────────────────────────────────────────────────────────────
  const ext  = cfg.dataFile.split('.').pop().toLowerCase();
  let rows;

  if (ext === 'xlsx' || ext === 'xls') {
    const wb      = XLSX.readFile(cfg.dataFile);
    const ws      = wb.Sheets[wb.SheetNames[0]];
    const allRows = XLSX.utils.sheet_to_json(ws, { header: 1 });
    const headers = allRows[0];
    rows = allRows
      .slice(cfg.startRow - 1, cfg.endRow)
      .map((raw, i) => {
        const rec = {};
        headers.forEach((h, j) => { rec[h] = raw[j] !== undefined ? String(raw[j]) : ''; });
        rec.__rowNum = cfg.startRow + i;
        return rec;
      })
      .filter(r => r['Name'] && r['Name'].trim() && isNaN(Number(r['Name'])));
  } else {
    // CSV fallback
    const { parse } = require('csv-parse/sync');
    const fs = require('fs');
    rows = parse(fs.readFileSync(cfg.dataFile, 'utf8'), { columns: true, skip_empty_lines: true });
    rows = rows.slice(cfg.startRow - 2, cfg.endRow - 1); // adjust for header
    rows.forEach((r, i) => { r.__rowNum = cfg.startRow + i; });
  }

  console.log(`\n🚀 ${rows.length} rows to submit (rows ${cfg.startRow}–${cfg.endRow})\n`);

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const nameCol = cfg.page1Fields.find(f => f.type === 'text')?.col || 'Name';
    console.log(`[${i + 1}/${rows.length}] Row ${r.__rowNum}: ${r[nameCol]}`);

    const browser = await chromium.launch({ headless: cfg.headless, slowMo: cfg.slowMo });
    const page    = await (await browser.newContext()).newPage();

    try {
      await fillForm(page, r);
      console.log(`  ✅ Submitted`);
      await page.waitForTimeout(2000);
    } catch (err) {
      console.error(`  ❌ Error: ${err.message}`);
      await page.waitForTimeout(3000);
    } finally {
      await browser.close();
    }

    if (i < rows.length - 1) await wait(2000);
  }

  console.log('\n✅ All done!');
}

main().catch(console.error);
