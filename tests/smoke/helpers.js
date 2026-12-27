async function startOwnLog(page) {
  await page.goto('/index.html');
  await page.waitForTimeout(800);
  const start = page.getByText("I'll start my own");
  if (await start.count()) {
    await start.click();
    await page.waitForTimeout(300);
  }
}

async function createBodyweightActivity(page, name, split = 'Pull') {
  await page.locator("[aria-label='Add New Activity']").click();
  await page.locator("[aria-label='Create New Activity']").click();
  await page.locator('input.form-input').first().fill(name);
  await page.getByRole('button', { name: split, exact: true }).click();
  await page.getByRole('button', { name: 'Reps', exact: true }).click();
  await page.getByRole('button', { name: 'Total', exact: true }).click();
  await page.getByRole('button', { name: 'Bodyweight', exact: true }).click();
  await page.getByRole('button', { name: 'No', exact: true }).click();
  await page.getByRole('button', { name: 'Create Activity' }).click();
  await page.waitForTimeout(500);
}

async function createWeightedActivity(page, name, split = 'Legs') {
  await page.locator("[aria-label='Add New Activity']").click();
  await page.locator("[aria-label='Create New Activity']").click();
  await page.locator('input.form-input').first().fill(name);
  await page.getByRole('button', { name: split, exact: true }).click();
  await page.getByRole('button', { name: 'Reps', exact: true }).click();
  await page.getByRole('button', { name: 'Total', exact: true }).click();
  await page.getByRole('button', { name: 'Weight', exact: true }).click();
  const gripNo = page.getByRole('button', { name: 'No', exact: true });
  if (await gripNo.count()) await gripNo.click();
  await page.getByRole('button', { name: 'Create Activity' }).click();
  await page.waitForTimeout(500);
}

module.exports = { startOwnLog, createBodyweightActivity, createWeightedActivity };
