// Runs the project's tests/no-auto-routines.js in a fresh real database.
const fs = require('fs');
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  const src = fs.readFileSync(process.env.HOME + '/Documents/Fitness-git/tests/no-auto-routines.js', 'utf8');
  await page.evaluate(() => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); });
  await page.addScriptTag({ content: src });
  console.log('seed:', await page.evaluate(() => noAutoRoutinesTest('seed')));
  await page.reload(); await page.waitForTimeout(1500);
  await page.addScriptTag({ content: src });
  const r = await page.evaluate(() => noAutoRoutinesTest('check'));
  console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
  await browser.close();
  process.exit(r === 'all passed' ? 0 : 1);
})();
