import { describe, expect, it } from 'vitest';
import { pageText, parseReport } from './report.mjs';

// Shaped like the open-slopes page: labels beside "open / total" numbers.
const PAGE = `
<header><button><img alt="Slopes status"> 134/214km <progress></progress></button></header>
<h2><em>Slopes</em> and facilities</h2>
<div class="update">Last update: Mon, 28/12/2026 - 15:27</div>
<div><span>Slopes</span><div role="progressbar" aria-valuenow="86"></div><span>86 / 140</span></div>
<div><span>Green slopes</span><span>21/23</span></div>
<div><span>Skiable kilometers</span><svg><title>x</title></svg><span>134/214</span></div>
<script>var Slopes = "1/2";</script>`;

describe('Grandvalira report', () => {
  it('reads open km, open slopes and the update time', () => {
    expect(parseReport(PAGE)).toEqual({
      km: { open: 134, total: 214 },
      slopes: { open: 86, total: 140 },
      updated: 'Mon, 28/12/2026 - 15:27',
    });
  });

  it('falls back to the header widget for km', () => {
    const r = parseReport('<a>Skiable Kms 120 120 / 214</a>');
    expect(r.km).toEqual({ open: 120, total: 214 });
    expect(r.slopes).toBeNull();
  });

  it('returns null when the numbers are missing', () => {
    expect(parseReport('<p>Closed for maintenance</p>')).toBeNull();
  });

  it('drops scripts and tags from the text', () => {
    expect(pageText('<p>a</p><script>b</script>  <b>c</b>')).toBe('a c');
  });
});
