const { test, expect } = require('@playwright/test');
const { startOwnLog, createBodyweightActivity } = require('./helpers');

test.describe('Fitness smoke', () => {
  test('fresh log shows the empty home state', async ({ page }) => {
    await startOwnLog(page);
    await expect(page.getByText('No activities logged yet today.')).toBeVisible();
    await expect(page.locator("[aria-label='Open calendar']")).toBeVisible();
    await expect(page.locator("[aria-label='Settings']")).toBeVisible();
  });

  test('day sheet can assign a split and open the chooser', async ({ page }) => {
    await startOwnLog(page);
    await page.locator('.day-display').click();
    await expect(page.getByText('Assign a split category to today')).toBeVisible();
    await page.getByRole('button', { name: 'Push', exact: true }).click();
    await expect(page.getByText('No push activities found yet')).toBeVisible();
    await page.locator('.day-detail-split').click();
    await expect(page.getByRole('button', { name: 'Remove Split' })).toBeVisible();
  });

  test('recommendation card appears after two past splits and Not today hides it', async ({ page }) => {
    await startOwnLog(page);
    await page.evaluate(async () => {
      await mergeDayRoutine(addDays(getTodayString(), -2), { split: 'push' });
      await mergeDayRoutine(addDays(getTodayString(), -1), { split: 'pull' });
    });
    await page.reload();
    await page.waitForTimeout(800);
    await page.locator('.day-display').click();
    await expect(page.getByText('UP NEXT IN YOUR ROTATION')).toBeVisible();
    await page.getByText('Not today').click();
    await expect(page.getByText('UP NEXT IN YOUR ROTATION')).toHaveCount(0);
  });

  test('logs a bodyweight set and shows it on the home card', async ({ page }) => {
    await startOwnLog(page);
    await createBodyweightActivity(page, 'Pull Up');
    await page.locator('.rep-btn').filter({ hasText: '5' }).first().click();
    await expect(page.getByText('BW × 5')).toBeVisible();
  });

  test('calendar, settings, and CSV export open', async ({ page }) => {
    await startOwnLog(page);
    await page.locator("[aria-label='Open calendar']").click();
    await expect(page.getByText('Calendar')).toBeVisible();
    await page.locator('.close-btn').last().click();
    await page.locator("[aria-label='Settings']").click();
    await expect(page.getByText('Manage splits')).toBeVisible();
    await page.getByText('Data', { exact: true }).click();
    const download = page.waitForEvent('download');
    await page.getByText('Export Data to CSV').click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/csv/i);
  });
});
