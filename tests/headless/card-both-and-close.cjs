// 1) Open the first activity card on the daily screen, tap Both: the card must stay open and gain a set.
// 2) Close the card and record, every frame, the card height and the next card's top.
//    A "nudge" is any movement after the animation should have settled (a jump at the end).
const { open } = require('./harness.cjs');
(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(async () => { localStorage.setItem('wp_tour_seen','1'); localStorage.setItem('wp_demo_offered','true'); await enterDemoMode(); });
  await page.reload(); await page.waitForTimeout(1800);
  let fails = 0;
  const card = () => page.locator('.exercise-group').first();
  const setCount = async () => card().locator('.set-box').count();
  await card().locator('.exercise-collapsible').click({ position: { x: 30, y: 10 } });
  await page.waitForTimeout(1000);
  const before = await setCount();
  const both = card().getByRole('button', { name: 'Both', exact: true });
  console.log('Both buttons:', await both.count());
  await both.click(); await page.waitForTimeout(1500);
  const expanded = await card().evaluate(el => el.classList.contains('exercise-group-expanded') && !!el.querySelector('.exercise-expanded-content.is-open'));
  const after = await setCount();
  console.log(`after Both: open=${expanded} sets ${before} -> ${after}`);
  if (!expanded) { fails++; console.log('FAIL card closed after Both'); }
  if (after !== before + 1) { fails++; console.log('FAIL Both did not add exactly one set'); }
  // Close and sample every frame.
  await page.evaluate(() => {
    window.__samples = [];
    const g = document.querySelectorAll('.exercise-group');
    const t0 = performance.now();
    const tick = () => {
      const c = document.querySelectorAll('.exercise-group');
      const a = c[0].getBoundingClientRect(), b = c[1].getBoundingClientRect();
      const name = c[0].querySelector('.exercise-name').getBoundingClientRect();
      window.__samples.push({ t: Math.round(performance.now() - t0), h: +a.height.toFixed(2), next: +b.top.toFixed(2), nameTop: +name.top.toFixed(2), nameLeft: +name.left.toFixed(2) });
      if (performance.now() - t0 < 1300) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await card().locator('.exercise-name').click();
  await page.waitForTimeout(1500);
  const s = await page.evaluate(() => window.__samples);
  // Print the last 12 frames and any frame-to-frame change after 650 ms.
  console.log(s.slice(-14).map(x => `${x.t}ms h=${x.h} next=${x.next} nameTop=${x.nameTop} nameLeft=${x.nameLeft}`).join('\n'));
  let jumps = [];
  for (let i = 1; i < s.length; i++) {
    const d = Math.abs(s[i].next - s[i - 1].next), dn = Math.abs(s[i].nameTop - s[i - 1].nameTop) + Math.abs(s[i].nameLeft - s[i - 1].nameLeft);
    // A snap: a frame that moves more than twice the previous frame (+0.5px) once the close
    // is easing out, or any movement at all after the 700 ms clock has finished.
    const prev = i > 1 ? Math.abs(s[i - 1].next - s[i - 2].next) : Infinity;
    if ((s[i].t > 400 && d > prev * 2 + 0.5) || (s[i].t > 760 && (d > 0.05 || dn > 0.05))) jumps.push(`${s[i].t}ms next moved ${d.toFixed(2)} (prev ${prev.toFixed(2)}) name moved ${dn.toFixed(2)}`);
  }
  console.log(jumps.length ? 'FAIL late movement:\n' + jumps.join('\n') : 'PASS close eases out with no snap at the end');
  if (jumps.length) fails++;
  console.log('errors:', errors.join('\n') || 'none');
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
