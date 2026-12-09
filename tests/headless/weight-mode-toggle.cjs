// 2026-12-09: the weight screen shows Total / Bar + plates / Per hand as a visible toggle,
// the bar total can be typed (plates per side follow), and a 70 lbs fixed barbell logs as 70.
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(async () => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); await enterDemoMode(); });
  await page.reload(); await page.waitForTimeout(1800);
  let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
  const card = page.locator('.exercise-group').first();
  await card.locator('.exercise-collapsible').click({ position: { x: 30, y: 10 } });
  await page.waitForTimeout(1000);
  await card.getByRole('button', { name: /add set/i }).first().click();
  await page.waitForTimeout(900);
  const toggle = page.getByRole('radiogroup', { name: 'How this set is loaded' });
  check(await toggle.isVisible(), 'mode toggle is on the first screen');
  check(await page.locator('[aria-haspopup="menu"]').count() === 0, 'no dropdown to open first');
  await toggle.getByRole('radio', { name: 'Bar + plates' }).click(); await page.waitForTimeout(300);
  check(await page.getByRole('radiogroup', { name: 'Which bar' }).isVisible(), 'bar choices show in bar mode');
  await page.getByRole('radio', { name: /45 lbs bar/ }).click();
  const total = page.getByRole('spinbutton', { name: /Total weight/ });
  await total.fill('70'); await page.waitForTimeout(200);
  const eq = await page.locator('.weight-equation span').first().textContent();
  check(/12\.5 lbs × 2/.test(eq), `typing 70 total gives 12.5 per side (${eq})`);
  check(await page.locator('#set-weight-input').inputValue() === '12.5', 'stepper shows 12.5 per side');
  await total.fill('30'); await page.waitForTimeout(200);
  check(await page.getByText('less than the bar alone').isVisible(), 'total under the bar explains Total');
  await total.fill('70'); await total.blur();
  await toggle.getByRole('radio', { name: 'Total' }).click(); await page.waitForTimeout(300);
  check(await page.locator('#set-weight-input').inputValue() === '70', 'switching to Total keeps 70');
  await page.screenshot({ path: 'weight-mode-total.png' });
  await page.getByRole('button', { name: /^Use 70 lbs$/ }).click(); await page.waitForTimeout(800);
  const repText = await page.locator('.modal').last().textContent();
  check(/70 lbs/.test(repText) && !/70 lbs total/.test(repText), 'rep screen reads 70 lbs');
  for (const w of [320, 375, 430]) {
    await page.setViewportSize({ width: w, height: 800 });
  }
  console.log('errors:', errors.join('\n') || 'none');
  await browser.close(); process.exit(fails ? 1 : 0);
})();
