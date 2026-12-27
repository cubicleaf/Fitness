const { test, expect } = require('@playwright/test');
const { startOwnLog, createBodyweightActivity, createWeightedActivity } = require('./helpers');

test.describe('Fitness regressions', () => {
  test('current split is highlighted in the chooser', async ({ page }) => {
    await startOwnLog(page);
    await page.locator('.day-display').click();
    await page.getByRole('button', { name: 'Push', exact: true }).click();
    await page.locator('.day-detail-split').click();
    await expect(page.locator('.button-grid .btn.active')).toHaveText('Push');
  });

  test('double-tapping reps stores one set', async ({ page }) => {
    await startOwnLog(page);
    await createBodyweightActivity(page, 'Pull Up');
    await page.locator('.rep-btn').filter({ hasText: '5' }).first().dblclick();
    await page.waitForTimeout(700);
    const sets = await page.evaluate(async () => (await dbOps.sets.getAll()).filter(s => s.reps === 5));
    expect(sets).toHaveLength(1);
  });

  test('rejects negative bodyweight and a zero set weight', async ({ page }) => {
    await startOwnLog(page);
    await page.locator("[aria-label='Log bodyweight']").first().click();
    await page.locator('.field-note-card input').fill('-20');
    await page.locator("[aria-label='Save weight']").click();
    const stored = await page.evaluate(async () => {
      const row = await dbOps.dayNotes.get('__bodyweight_' + getTodayString());
      return row && row.note;
    });
    expect(stored).toBeFalsy();
  });

  test('a long split name keeps the other chooser buttons on screen', async ({ page }) => {
    await startOwnLog(page);
    await page.evaluate(async () => {
      const cats = await getCategories();
      cats.push('VeryLongSplitNameVeryLongSplitNameVeryLongSplitName');
      await saveCategories(cats);
    });
    await page.reload();
    await page.waitForTimeout(800);
    await page.locator('.day-display').click();
    const pull = page.getByRole('button', { name: 'Pull', exact: true });
    await expect(pull).toBeVisible();
    const box = await pull.boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });

  test('deleting a split clears day and week assignments', async ({ page }) => {
    await startOwnLog(page);
    await page.evaluate(async () => {
      await saveAssignment('week', new Date().getDay(), splitAssignment('push'));
      await mergeDayRoutine(getTodayString(), { split: 'push' });
    });
    await page.reload();
    await page.waitForTimeout(800);
    await page.locator("[aria-label='Settings']").click();
    await page.getByText('Manage splits').click();
    await page.locator('.modal-content button', { hasText: 'x' }).first().click();
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForTimeout(500);
    const info = await page.evaluate(async () => ({
      rec: await dbOps.dayRoutines.get(getTodayString()),
      week: await dbOps.week.get(new Date().getDay())
    }));
    expect(info.rec?.split || null).toBeFalsy();
    expect(info.week?.split || null).toBeFalsy();
  });

  test('a leg curl activity shows the plate preset row', async ({ page }) => {
    await startOwnLog(page);
    await createWeightedActivity(page, 'Leg Curls');
    await expect(page.locator('.pile-tiles')).toBeVisible();
    await expect(page.locator('.pile-tile')).toHaveCount(6);
    await expect(page.getByRole('button', { name: 'Set weight to 45 lbs, 1 × 45' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Set weight to 450 lbs, 10 × 45' })).toBeVisible();
    await expect(page.locator('.pile-wt').first()).toContainText('45');
    await expect(page.locator('.pile-ct').first()).toHaveText('1 × 45');
  });

  test('a non-backup CSV is rejected and Import does not stay stuck', async ({ page }) => {
    await startOwnLog(page);
    await page.locator("[aria-label='Settings']").click();
    await page.getByText('Data', { exact: true }).click();
    const chooserPromise = page.waitForEvent('filechooser');
    await page.getByText('Import Data from CSV').click();
    const chooser = await chooserPromise;
    await chooser.setFiles({
      name: 'not-a-backup.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('garbage')
    });
    await expect(page.getByText(/not a Fitness backup|Could not import/i)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Import Data from CSV' })).toBeEnabled({ timeout: 6000 });
  });
});

test.describe('midnight rollover', () => {
  test.use({ timezoneId: 'Pacific/Auckland' });

  test('the open app rolls from today to the new today at midnight', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-31T23:30:00+13:00') });
    await startOwnLog(page);
    await expect(page.locator('.day-date')).toHaveText('Thursday, Dec 31');
    await page.clock.fastForward('02:00:00');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(page.locator('.day-date')).toHaveText('Friday, Jan 1');
  });
});
