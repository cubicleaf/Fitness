// Past days keep their split. Uses a fresh real (non-demo) database in a throwaway profile.
// Exit 1 on any failed check.
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(() => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); });
  await page.reload(); await page.waitForTimeout(1500);
  const out = await page.evaluate(async () => {
    const res = [], check = (ok, msg) => res.push(`${ok ? 'ok  ' : 'FAIL'} ${msg}`);
    const has = typeof resolvePastSplitLabel === 'function';
    const label = async d => has ? resolvePastSplitLabel(d) : ((await dbOps.dayNotes.get(`__split_${d}`))?.note || '');
    const today = getTodayString();
    const back = n => { const d = parseLocalDate(today); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
    await saveCategories(['push', 'pull', 'legs', 'mobility']);
    // 1. A split picked on the day itself (how the day sheet saves today's split).
    await mergeDayRoutine(back(1), { split: 'push' });
    check(await label(back(1)) === 'push', `split picked on the day survives midnight (${back(1)} -> "${await label(back(1))}")`);
    // 2. Explicit None stays None.
    await mergeDayRoutine(back(2), { split: null });
    check(await label(back(2)) === '', 'a day set to None stays None');
    // 3. A day that followed the weekday plan, since the plan was set.
    const dow = parseLocalDate(back(3)).getDay();
    await new Promise(r => { const t = db.transaction('week', 'readwrite'); t.objectStore('week').put({ dayOfWeek: dow, routineId: null, split: 'mobility' }); t.oncomplete = r; });
    check(await label(back(3)) === 'mobility', `a day that followed the weekday plan keeps it (${back(3)} -> "${await label(back(3))}")`);
    check(await label('2026-11-03') === '', 'days before 2026-11-23 do not borrow today\'s weekday plan');
    // 4. Changing the weekday later does not rewrite that past day.
    if (typeof saveAssignment === 'function') await saveAssignment('week', dow, splitAssignment('Legs'));
    check(await label(back(3)) === 'mobility', `changing the weekday keeps history (${back(3)} -> "${await label(back(3))}")`);
    check((await dbOps.week.get(dow)).split === 'legs', 'the weekday itself changed to legs');
    // 5. Legacy note still read.
    await dbOps.dayNotes.set(`__split_${back(9)}`, 'pull');
    check(await label(back(9)) === 'pull', 'old-style note still read');
    // 6. A routine-pointing record (pre-11-23 data) still read.
    await dbOps.routines.put({ id: 'rt_mig_legs', name: 'legs', mode: 'split', splitName: 'legs', auto: true, manualOrder: null, createdAt: 1 });
    await dbOps.dayRoutines.set(back(11), 'rt_mig_legs');
    check(await label(back(11)) === 'legs', 'old record pointing at a hidden split routine still read');
    // 7. Rename carries onto records.
    if (typeof renameSplitInAssignments === 'function') await renameSplitInAssignments('push', 'chest');
    check(await label(back(1)) === 'chest', 'renaming a split carries to dated records');
    // 8. Loading a future date with no records does not throw.
    let threw = null; try { await resolveSplitDate('2099-03-03', ['push']); } catch (e) { threw = e.message; }
    check(!threw, 'a date with no records loads without error' + (threw ? ` (${threw})` : ''));
    return { res, y: back(1) };
  });
  console.log(out.res.join('\n'));
  // 9. On screen: yesterday's header shows its split.
  await page.reload(); await page.waitForTimeout(1500);
  const jump = page.locator('[aria-label="Jump to today"]'); if (await jump.count()) { await jump.click(); await page.waitForTimeout(500); }
  await page.locator('[aria-label="Previous day"]').click(); await page.waitForTimeout(1000);
  const head = (await page.locator('.day-display').innerText()).replace(/\n+/g, ' / ');
  const shown = /chest|push/i.test(head);
  console.log(`${shown ? 'ok  ' : 'FAIL'} yesterday's header shows its split: "${head}"`);
  const fails = out.res.filter(x => x.startsWith('FAIL')).length + (shown ? 0 : 1);
  const errs = errors.filter(e => /DB load day failed/.test(e));
  if (errs.length) console.log('FAIL day load errors:', errs.join(' | '));
  console.log(fails || errs.length ? `FAIL ${fails + errs.length}` : 'PASS past splits kept');
  await browser.close();
  process.exit(fails || errs.length ? 1 : 0);
})();
