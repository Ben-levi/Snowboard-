// Grandvalira's own slope report: open km and open slopes, from https://www.grandvalira.com/en/resort/open-slopes.
// The deploy workflow runs this before each build (and once a day on a schedule) and puts the numbers in
// public/grandvalira.json for the site's Grandvalira card. If the page can't be read, nothing is written and
// the card shows only its link.
//
//   node tools/grandvalira/report.mjs public/grandvalira.json
import { writeFile } from 'node:fs/promises';

export const REPORT_URL = 'https://www.grandvalira.com/en/resort/open-slopes';

// The page's visible text, one space between words.
export function pageText(html) {
  return String(html)
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const pair = (text, patterns) => {
  for (const re of patterns) {
    const m = text.match(re);
    if (m) {
      const open = Number(m[1]);
      const total = Number(m[2]);
      if (Number.isFinite(open) && Number.isFinite(total) && total > 0 && open <= total) return { open, total };
    }
  }
  return null;
};

// { km: { open, total }, slopes: { open, total }, updated } or null when the page doesn't have them.
export function parseReport(html) {
  const text = pageText(html);
  const km = pair(text, [/Skiable kilometers\s+(\d+)\s*\/\s*(\d+)/i, /Skiable Kms\s+(?:\d+\s+)?(\d+)\s*\/\s*(\d+)/i, /(\d+)\s*\/\s*(\d+)\s*km\b/i]);
  const slopes = pair(text, [/\bSlopes\s+(\d+)\s*\/\s*(\d+)/]);
  if (!km && !slopes) return null;
  const updated = text.match(/Last update:\s*([A-Za-z]{3},\s*\d{2}\/\d{2}\/\d{4}\s*-\s*\d{2}:\d{2})/)?.[1] ?? null;
  return { km, slopes, updated };
}

async function main(out) {
  const res = await fetch(REPORT_URL, {
    headers: { 'user-agent': 'Mozilla/5.0 (compatible; snow-crew trip site)', 'accept-language': 'en' },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const report = parseReport(await res.text());
  if (!report) throw new Error('no slope numbers on the page');
  const data = { ...report, source: REPORT_URL, fetchedAt: new Date().toISOString() };
  await writeFile(out, `${JSON.stringify(data, null, 2)}\n`);
  console.log(`Grandvalira: ${JSON.stringify(data)}`);
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  main(process.argv[2] ?? 'public/grandvalira.json').catch((e) => {
    console.warn(`Grandvalira report not updated: ${e.message}`);
  });
}
