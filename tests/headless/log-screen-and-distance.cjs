// 2026-12-09: (1) tapping an activity in Add Activity opens the log screen with a gold
// "Log a set" carrying last time, plus History / Notes / Edit. Edit works for an activity
// with no sets today, logs nothing, and closing returns to the log screen.
// (2) Distance is a keypad: 3, 1, 0 reads 3.10; Clear empties it.
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(async () => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); await enterDemoMode(); });
  await page.reload(); await page.waitForTimeout(1800);
  let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
  const daySetCount = () => page.evaluate(async () => (await dbOps.sets.getAll()).length);
  const onToday = async name => (await page.locator('.exercise-group .exercise-name', { hasText: name }).count()) > 0;
  const openPicker = async () => { await page.getByRole('button', { name: 'Add New Activity' }).click(); await page.waitForTimeout(700); };
  const pick = async name => {
    await page.locator('.category-tab', { hasText: /^All$/ }).click(); await page.waitForTimeout(400);
    await page.locator('.exercise-picker-item', { hasText: name }).first().click(); await page.waitForTimeout(800);
  };
  const before = await daySetCount();
  const dayNames = await page.locator('.exercise-group .exercise-name').allTextContents();
  await openPicker();
  await page.locator('.category-tab', { hasText: /^All$/ }).click(); await page.waitForTimeout(400);
  const pickerNames = await page.locator('.exercise-picker-item .exercise-picker-name').allTextContents();
  const target = pickerNames.find(n => !dayNames.some(d => d.includes(n)) && !/treadmill|run|walk|bike|row/i.test(n));
  console.log('off-day activity:', target, '| on the day:', dayNames.join(', '));
  const lateralOnDay = false;
  await pick(target);
  const hero = page.locator('.log-set-hero');
  check(await hero.isVisible(), 'log screen leads with the gold Log a set');
  const heroText = await hero.textContent();
  check(/Log a set/.test(heroText) && /(Last ·|First time)/.test(heroText), `button carries last time (${heroText.replace(/\s+/g, ' ')})`);
  const bg = await hero.evaluate(el => getComputedStyle(el).getPropertyValue('--auto-squircle-fill') || getComputedStyle(el).backgroundColor);
  check(/212, 166, 58|d4a63a/i.test(bg), `button is gold (${bg})`);
  const links = page.getByRole('group', { name: /options$/ });
  check(await links.getByRole('button').count() === 3, 'History, Notes and Edit are on the log screen');
  await links.getByRole('button', { name: 'Edit' }).click(); await page.waitForTimeout(800);
  check(await page.getByRole('button', { name: 'Rename' }).isVisible(), 'Edit opens the edit options');
  check(await page.getByText('Delete all sets for today').count() === (lateralOnDay ? 1 : 0), '"delete today" shows only when the activity is on the day');
  check(await daySetCount() === before, `nothing was logged (${before} sets in the database)`);
  await page.locator('.modal .close-btn').last().click(); await page.waitForTimeout(800);
  check(await page.locator('.log-set-hero').isVisible(), 'closing Edit returns to the log screen');
  await page.locator('.log-screen-link', { hasText: 'Edit' }).click(); await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Rename' }).click(); await page.waitForTimeout(900);
  check(await page.locator('.modal input').first().inputValue().then(v => v === target).catch(() => false), 'Rename opens for an activity with no card today');
  await page.screenshot({ path: 'log-rename.png' });
  // Distance keypad
  await page.reload(); await page.waitForTimeout(1800);
  await openPicker(); await pick('Treadmill');
  await page.locator('.log-set-hero').click(); await page.waitForTimeout(1200);
  if (await page.locator('.weight-ring-confirm').count()) { await page.locator('.weight-ring-confirm').click(); await page.waitForTimeout(1000); }
  // Demo runs never logged a distance, so (since the 2026-12-09 usage rule) it sits behind "+ Distance".
  check(await page.locator('.distance-add').count() === 1 && await page.locator('.distance-pad').count() === 0, 'never-used distance waits behind + Distance');
  await page.locator('.distance-add').click(); await page.waitForTimeout(300);
  const pad = page.locator('.distance-pad');
  check(await pad.isVisible(), 'distance keypad shows');
  check(await page.locator('.distance-ruler').count() === 0, 'drag ruler is gone');
  await page.locator('.distance-pad-key.is-action', { hasText: 'Clear' }).click();
  for (const k of ['3', '1', '0']) await pad.getByRole('button', { name: k, exact: true }).click();
  check((await page.locator('.distance-pad-value').textContent()) === '3.10', 'typing 3 1 0 reads 3.10');
  await pad.getByRole('button', { name: 'Delete last digit' }).click();
  check((await page.locator('.distance-pad-value').textContent()) === '0.31', 'backspace drops the last digit');
  await pad.getByRole('button', { name: 'Clear distance' }).click();
  check((await page.locator('.distance-pad-value').textContent()) === '0.00', 'Clear empties it');
  await page.screenshot({ path: 'distance-pad.png' });
  console.log('errors:', errors.join('\n') || 'none');
  await browser.close(); process.exit(fails ? 1 : 0);
})();
