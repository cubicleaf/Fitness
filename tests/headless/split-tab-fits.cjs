// Day sheet split tab: the label text must sit inside the visible plate at every phone width,
// for short and long split names. Fails (exit 1) on any spill.
const { open } = require('./harness.cjs');
const names = ['push', 'mobility', 'stretch', 'upper body hypertrophy'];
const widths = [320, 375, 390, 430];
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(async () => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); await enterDemoMode(); });
  await page.reload(); await page.waitForTimeout(1500);
  let fails = 0;
  for (const name of names) {
    await page.evaluate(async n => { const cats = await getCategories(); if (!cats.includes(n)) await saveCategories([...cats, n]); await mergeDayRoutine(getTodayString(), { split: n }); }, name);
    for (const w of widths) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.reload(); await page.waitForTimeout(1200);
      const jump = page.locator('[aria-label="Jump to today"]');
      if (await jump.count()) { await jump.click(); await page.waitForTimeout(500); }
      await page.locator('.day-display').click(); await page.waitForTimeout(900);
      const r = await page.evaluate(() => {
        const btn = document.querySelector('.day-detail-tab:not(.day-detail-split)');
        if (!btn) return { missing: true };
        const plate = btn.querySelector(':scope > .auto-squircle-svg');
        const pr = (plate || btn).getBoundingClientRect();
        // The text's own extent, via a Range over the text nodes.
        const range = document.createRange(); range.selectNodeContents(btn.querySelector('.day-detail-tab-label') || btn);
        const rects = [...range.getClientRects()].filter(x => x.width > 0);
        const left = Math.min(...rects.map(x => x.left)), right = Math.max(...rects.map(x => x.right));
        const label = btn.querySelector('.day-detail-tab-label');
        const clipped = label ? label.scrollWidth > label.clientWidth + 1 : false;
        return { text: btn.innerText, plate: [pr.left, pr.right].map(Math.round), textX: [left, right].map(Math.round), clipped, visibleRight: label ? Math.min(right, label.getBoundingClientRect().right) : right, plateRight: pr.right, visibleLeft: label ? Math.max(left, label.getBoundingClientRect().left) : left, plateLeft: pr.left };
      });
      const spill = r.missing || r.visibleLeft < r.plateLeft + 4 || r.visibleRight > r.plateRight - 4;
      console.log(`${spill ? 'FAIL' : 'ok  '} ${w}px ${name.padEnd(24)} "${r.text}" plate ${r.plate} text ${r.textX}${r.clipped ? ' (ellipsis)' : ''}`);
      if (spill) fails++;
      await page.keyboard.press('Escape').catch(() => {});
    }
  }
  console.log(fails ? `FAIL ${fails} spills` : 'PASS label inside its plate everywhere');
  console.log('errors:', errors.filter(e => !/DB load day failed/.test(e)).join('\n') || 'none');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
