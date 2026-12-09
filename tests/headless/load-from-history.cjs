// 2026-12-09: a new set starts with the load of the activity's most recent set.
// (1) A weighted activity whose last sets were bodyweight goes straight to reps, Load chip says BW.
// (2) A bodyweight activity whose last set had weight opens the weight screen at that weight.
// (3) An activity with no history still follows its own setting.
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(async () => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); await enterDemoMode(); });
  await page.reload(); await page.waitForTimeout(1800);
  let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
  // Append sets after the activity's latest set, same date, so they are the most recent.
  const appendSets = (name, make, n) => page.evaluate(async ({ name, make, n }) => {
    const ex = (await dbOps.exercises.getAll()).find(e => e.name === name);
    const sets = (await dbOps.sets.getByExerciseId(ex.id)).sort((a, b) => b.date.localeCompare(a.date) || (b.setOrder || 0) - (a.setOrder || 0));
    const last = sets[0];
    for (let i = 1; i <= n; i++) await dbOps.sets.add({ ...last, id: 'test_' + name + i, setOrder: (last.setOrder || 1) + i, createdAt: Date.now() + i, ...make });
    return { weightDefault: ex.weightDefault || 'weighted', date: last.date };
  }, { name, make, n });
  const openLog = async name => {
    await page.getByRole('button', { name: 'Add New Activity' }).click(); await page.waitForTimeout(700);
    await page.locator('.category-tab', { hasText: /^All$/ }).click(); await page.waitForTimeout(400);
    await page.locator('.exercise-picker-item', { hasText: name }).first().click(); await page.waitForTimeout(800);
    await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  };
  const screen = async () => (await page.locator('.weight-picker-modal').count()) ? 'weight' : (await page.locator('.rep-grid').count()) ? 'reps' : 'other';
  const a = await appendSets('Dumbbell Curls', { weight: null, weightType: 'bodyweight', weightMeaning: 'total', reps: 12 }, 3);
  console.log('Dumbbell Curls setting:', a.weightDefault);
  await openLog('Dumbbell Curls');
  check(await screen() === 'reps', 'weighted activity after 3 bodyweight sets opens reps, not weights');
  check(await page.getByRole('button', { name: /Load: BW/ }).count() === 1, 'Load chip shows bodyweight and can change it');
  await page.reload(); await page.waitForTimeout(1800);
  const bwName = 'Zz Weighted Dips';
  await page.evaluate(async name => {
    const id = 'test_bw'; await dbOps.exercises.add({ id, name, type: 'reps', weightDefault: 'bodyweight', categories: ['push'], category: 'push', createdAt: Date.now() });
    const base = { exerciseId: id, exerciseName: name, date: '2026-11-01', weightMeaning: 'total', type: 'reps', exerciseOrder: 1 };
    await dbOps.sets.add({ ...base, id: 'test_bw1', setOrder: 1, weight: null, weightType: 'bodyweight', reps: 10, createdAt: 1 });
    await dbOps.sets.add({ ...base, id: 'test_bw2', setOrder: 2, weight: 25, weightType: 'lbs', reps: 8, createdAt: 2 });
  }, bwName);
  await page.reload(); await page.waitForTimeout(1800);
  await openLog(bwName);
  check(await screen() === 'weight', `${bwName} (set to bodyweight) after a 25 lbs set opens the weight screen`);
  check(await page.locator('#set-weight-input').inputValue() === '25', 'weight screen starts at 25');
  await page.reload(); await page.waitForTimeout(1800);
  const fresh = await page.evaluate(async () => { const id = 'test_fresh'; await dbOps.exercises.add({ id, name: 'Zz Fresh Lift', type: 'reps', weightDefault: 'weighted', categories: ['push'], category: 'push', createdAt: Date.now() }); return id; });
  await page.reload(); await page.waitForTimeout(1800);
  await openLog('Zz Fresh Lift');
  check(await screen() === 'weight', 'activity with no history follows its own setting');
  console.log('errors:', errors.join('\n') || 'none');
  await browser.close(); process.exit(fails ? 1 : 0);
})();
