const express = require('express');
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');

const app = express();
const PORT = process.env.PORT || 3000;

// Resolve paths relative to this file — no absolute paths hardcoded
const ROOT = path.dirname(path.resolve(__filename));
const CONTENT_DIR = path.join(ROOT, 'content');
const PUBLIC_DIR = path.join(ROOT, 'public');

app.use(express.static(PUBLIC_DIR));

// ── Helpers ────────────────────────────────────────────────────────────────

function getAvailableYears() {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  return fs.readdirSync(CONTENT_DIR)
    .filter(d => /^\d{4}$/.test(d) && fs.statSync(path.join(CONTENT_DIR, d)).isDirectory())
    .sort()
    .reverse();
}

function readYearContent(year) {
  const dir = path.join(CONTENT_DIR, String(year));
  const mdPath = path.join(dir, 'strategy.md');
  const metaPath = path.join(dir, 'meta.json');
  if (!fs.existsSync(mdPath)) return null;
  const md = fs.readFileSync(mdPath, 'utf-8');
  const meta = fs.existsSync(metaPath)
    ? JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
    : {};
  return { md, meta, year };
}

// ── API ────────────────────────────────────────────────────────────────────

app.get('/api/years', (_req, res) => {
  res.json(getAvailableYears());
});

app.get('/api/strategy/:year', (req, res) => {
  const data = readYearContent(req.params.year);
  if (!data) return res.status(404).json({ error: 'Year not found' });
  res.json({ year: data.year, meta: data.meta, html: marked(data.md) });
});

// ── Download: Markdown ─────────────────────────────────────────────────────

app.get('/download/:year/md', (req, res) => {
  const { year } = req.params;
  const mdPath = path.join(CONTENT_DIR, year, 'strategy.md');
  if (!fs.existsSync(mdPath)) return res.status(404).send('Not found');
  res.setHeader('Content-Disposition', `attachment; filename="computex-${year}-strategy.md"`);
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.sendFile(mdPath);
});

// ── Download: PDF (puppeteer) ──────────────────────────────────────────────

app.get('/download/:year/pdf', async (req, res) => {
  const { year } = req.params;
  const data = readYearContent(year);
  if (!data) return res.status(404).send('Not found');

  let puppeteer;
  try {
    puppeteer = require('puppeteer');
  } catch {
    return res.status(503).send('PDF 產生器尚未安裝，請執行 npm install');
  }

  const host = `http://127.0.0.1:${PORT}`;
  const printUrl = `${host}/print/${year}`;

  try {
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
    });
    const page = await browser.newPage();
    await page.goto(printUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '15mm', right: '12mm', bottom: '15mm', left: '12mm' }
    });
    await browser.close();

    res.setHeader('Content-Disposition', `attachment; filename="computex-${year}-strategy.pdf"`);
    res.setHeader('Content-Type', 'application/pdf');
    res.send(pdf);
  } catch (err) {
    console.error('PDF generation error:', err.message);
    res.status(500).send('PDF 產生失敗：' + err.message);
  }
});

// ── Print page (PDF source) ────────────────────────────────────────────────

app.get('/print/:year', (req, res) => {
  const data = readYearContent(req.params.year);
  if (!data) return res.status(404).send('Not found');
  const { meta } = data;
  const html = marked(data.md);
  res.send(`<!DOCTYPE html>
<html lang="zh-TW">
<head>
<meta charset="UTF-8">
<title>COMPUTEX ${data.year} 攻略</title>
<style>
  body { font-family: 'Noto Sans TC', sans-serif; color: #1a1a2e; max-width: 900px; margin: 0 auto; padding: 20px; font-size: 13px; line-height: 1.6; }
  h1 { color: #0077b6; border-bottom: 3px solid #0077b6; padding-bottom: 8px; }
  h2 { color: #023e8a; border-left: 4px solid #0096c7; padding-left: 10px; margin-top: 24px; }
  h3 { color: #0077b6; }
  table { border-collapse: collapse; width: 100%; margin: 12px 0; font-size: 12px; }
  th { background: #0077b6; color: white; padding: 6px 10px; text-align: left; }
  td { border: 1px solid #ccc; padding: 5px 10px; }
  tr:nth-child(even) td { background: #f0f8ff; }
  code { background: #e8f4f8; padding: 2px 5px; border-radius: 3px; font-size: 11px; }
  pre { background: #1a1a2e; color: #e0e0e0; padding: 12px; border-radius: 6px; white-space: pre-wrap; font-size: 11px; }
  blockquote { border-left: 4px solid #0096c7; margin: 0; padding: 8px 16px; background: #e8f4f8; color: #023e8a; }
  .header { text-align: center; margin-bottom: 30px; }
  .header h1 { border: none; font-size: 28px; }
  .meta { text-align: center; color: #666; font-size: 12px; margin-bottom: 20px; }
  .floorplan-note { background: #e8f4f8; border: 1px solid #0096c7; border-radius: 6px; padding: 12px; margin: 20px 0; }
  @media print { body { font-size: 11px; } h1 { font-size: 20px; } }
</style>
</head>
<body>
<div class="header">
  <h1>COMPUTEX ${data.year} 南港館贈品攻略</h1>
  ${meta.subtitle ? `<p>${meta.subtitle}</p>` : ''}
</div>
<div class="meta">
  展覽日期：${meta.dates || '2026 年 6 月 2–5 日'} ｜ 場館：${meta.venue || '台北南港展覽館一館、二館'} ｜ 產生時間：${new Date().toLocaleDateString('zh-TW')}
</div>
${html}
</body>
</html>`);
});

// ── Catch-all → index.html ────────────────────────────────────────────────

app.get('*', (_req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`COMPUTEX Strategy running → http://0.0.0.0:${PORT}`);
  console.log(`Available years: ${getAvailableYears().join(', ')}`);
});
