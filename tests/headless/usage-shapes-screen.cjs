// 2026-12-09, Tim: "the screen that you see being dynamic to the activity, based on how the user has used
// the capability of that activity." Grip shows once used and starts at the last grip; other activities get
// "+ Grip". Distance shows once logged. Bands used on the activity are offered first.
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(async () => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); await enterDemoMode(); });
  await page.reload(); await page.waitForTimeout(1800);
  let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails++; };
  // Three test activities, none with a name the grip or distance guess knows.
  await page.evaluate(async () => {
    const add = async (id, name, type, sets) => {
      await dbOps.exercises.add({ id, name, type, weightDefault: 'weighted', categories: ['other'], category: 'other', createdAt: Date.now() });
      let i = 0; for (const extra of sets) { i++; await dbOps.sets.add({ id: `${id}_${i}`, exerciseId: id, exerciseName: name, date: '2026-11-0' + i, setOrder: 1, exerciseOrder: 1, weightMeaning: 'total', type, createdAt: i, ...extra }); }
    };
    await add('t_grip', 'Zz Gripped Press', 'reps', [{ weight: 50, weightType: 'lbs', reps: 8, gripType: 'neutral', gripWidth: 'wide' }, { weight: 55, weightType: 'lbs', reps: 8 }]);
    await add('t_plain', 'Zz Plain Press', 'reps', [{ weight: 50, weightType: 'lbs', reps: 8 }]);
    await add('t_dist', 'Zz Sled Push', 'timed', [{ weight: null, weightType: 'none', duration: 60, distance: 0.2, distanceUnit: 'mi' }]);
    await add('t_band', 'Zz Assisted Dip', 'reps', [{ weight: null, weightType: 'banded', bandedColor: 'Green Thick', reps: 8 }, { weight: 30, weightType: 'lbs', reps: 8 }]);
  });
  await page.reload(); await page.waitForTimeout(1800);
  const openLog = async name => {
    await page.getByRole('button', { name: 'Add New Activity' }).click(); await page.waitForTimeout(700);
    await page.locator('.category-tab', { hasText: /^All$/ }).click(); await page.waitForTimeout(400);
    await page.locator('.exercise-picker-item', { hasText: name }).first().click(); await page.waitForTimeout(800);
  };
  await openLog('Zz Gripped Press');
  check(/Neutral · Wide/.test(await page.locator('.log-set-hero').textContent()) === false, 'hero shows the last set (which had no grip)');
  await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  check(await page.locator('.grip-line').count() === 1, 'grip line shows for an activity that has used grip');
  check(/Neutral · Wide/.test(await page.locator('.grip-line').textContent()), `grip starts at the last grip (${await page.locator('.grip-line').textContent()})`);
  await page.locator('.grip-line').click(); await page.waitForTimeout(500);
  check(await page.getByText('used a grip on this activity before').count() === 1, 'grip sheet says why it shows');
  await page.reload(); await page.waitForTimeout(1800);
  await openLog('Zz Plain Press'); await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  check(await page.locator('.grip-line').count() === 0 && await page.locator('.grip-add').count() === 1, 'never-used grip is a small + Grip');
  await page.locator('.grip-add').click(); await page.waitForTimeout(500);
  await page.locator('.picker-sheet, .modal').last().getByRole('button', { name: 'Supinated' }).click(); await page.waitForTimeout(300);
  await page.locator('.picker-sheet-overlay').click({ position: { x: 10, y: 10 } }); await page.waitForTimeout(500);
  await page.locator('.weight-ring-confirm').click(); await page.waitForTimeout(900);
  await page.locator('.rep-btn', { hasText: /^10$/ }).click(); await page.waitForTimeout(1200);
  const saved = await page.evaluate(async () => (await dbOps.sets.getByExerciseId('t_plain')).some(s => s.gripType === 'supinated'));
  check(saved, 'grip picked from + Grip is saved on the set');
  await page.reload(); await page.waitForTimeout(1800);
  await openLog('Zz Plain Press'); await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  check(await page.locator('.grip-line').count() === 1, 'after one use, grip shows for that activity');
  await page.reload(); await page.waitForTimeout(1800);
  await openLog('Zz Sled Push'); await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  if (await page.locator('.weight-ring-confirm').count()) { await page.locator('.weight-ring-confirm').click(); await page.waitForTimeout(1000); }
  check(await page.locator('.distance-pad').count() === 1, 'distance shows for an activity that has logged one (name gives no hint)');
  await page.reload(); await page.waitForTimeout(1800);
  await openLog('Zz Assisted Dip'); await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  await page.getByRole('button', { name: 'Change how this set is loaded' }).click(); await page.waitForTimeout(500);
  check(await page.getByRole('group', { name: /Bands you/ }).getByRole('button', { name: 'Green Thick' }).count() === 1, 'Load sheet offers the band used before');
  await page.getByRole('button', { name: 'Green Thick' }).click(); await page.waitForTimeout(900);
  check(await page.locator('.rep-grid').count() === 1, 'one tap on the band goes to reps');
  // A name the grip guess knows, with sets but never a grip: history wins, so it's "+ Grip".
  await page.reload(); await page.waitForTimeout(1800);
  await page.evaluate(async () => { await dbOps.exercises.add({ id: 't_curl', name: 'Zz Cable Curl', type: 'reps', weightDefault: 'weighted', categories: ['pull'], category: 'pull', createdAt: Date.now() }); await dbOps.sets.add({ id: 't_curl_1', exerciseId: 't_curl', exerciseName: 'Zz Cable Curl', date: '2026-11-02', setOrder: 1, exerciseOrder: 1, weight: 30, weightType: 'lbs', weightMeaning: 'total', reps: 10, type: 'reps', createdAt: 1 }); });
  await page.reload(); await page.waitForTimeout(1800);
  await openLog('Zz Cable Curl'); await page.locator('.log-set-hero').click(); await page.waitForTimeout(1000);
  check(await page.locator('.grip-line').count() === 0 && await page.locator('.grip-add').count() === 1, 'name says curl, history has no grip: + Grip, not the line');
  console.log('errors:', errors.join('\n') || 'none');
  await browser.close(); process.exit(fails ? 1 : 0);
})();
