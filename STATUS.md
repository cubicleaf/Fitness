---
attention: Active
state: Live
form: Website
updated: 2026-12-09
live_url: https://fit-logs.vercel.app
---

**Last updated:** 2026-12-09

## Where it stands

(Written 2026-11-20 from the 2026-11-15 reconciliation audit. Evidence for every line: `_docs/audit-2026-11-15/REPORT.md`.)

- **Live = `main` = this Mac.** Production serves commit `e05ac98` (2026-10-30), byte for byte, as checked on 2026-11-15. There is no local-only work and nothing waiting to deploy.
- **Pushing to `main` deploys.** Vercel publishes every push within a minute or two. A note that says "not deployed" is only true until the push.
- **Everything through round 5 (2026-10-27) and the demo families (2026-10-30) is shipped:** routines and Split assignments, per-set equipment, timers with the minutes dial and Stopwatch/Countdown tiles, distance ruler, search suggestions, typed deletion, gold logged rows, half-height family cards.
- **Tim's phone may still hold routines and weekday assignments he never chose**, made between 2026-10-02 and 2026-10-27. The 10-27 fix stopped new ones; it did not remove old ones.
- **The demo data ran out on 2026-11-09.** The sample log still loads but shows nothing newer.
- **Older entries below that say "local", "uncommitted" or "not deployed" are corrected in place** with a dated audit marker. The ones that were wrong all shipped.

## History

The dated build diary ("Where I left off", July to 2026-10-27) and the Activity log were moved word for word to [`_docs/STATUS-HISTORY-through-2026-10.md`](./_docs/STATUS-HISTORY-through-2026-10.md) on 2026-11-20. Look there for "why did we do X in September". Decisions stay below.

## Decisions

### 2026-12-11 — Header icons and the weight screen's plate row
**What:** The four header icons are the filled calendar, scale, speech bubble, and gear from the approved set. The weight screen is a two-row stepper (with 0.5), six 45 lb plate presets where plates are the default, and past weights four across. On this branch only; `main` is unchanged, so the live site is unchanged.
**Why:** Tim approved the icon set ("Icons are done") and the plate pile ("This works, ship it").
**How to apply:** `platesDefaultFor` in `index.html`. A plate tile fills the number; the check still logs it. Past-weight tiles still log in one tap. There is no stored plates flag: a bar style means plates, and a plate-machine or barbell name does too when the style is Total. Dumbbell, cable, band, and kettlebell names do not.

### 2026-12-09 — Grip, distance and bands follow how the activity has been used (merged to `main` at Tim's go-ahead)
**What:** Tim said build all three. Grip: shows once any set of the activity had a grip, as one line in words ("Pronated · Wide · change") starting at the last grip used on any day, and the "Last" lines include it. An activity with sets but no grip ever gets a small "+ Grip"; picking one there saves it and grip shows from then on. Grip turned on by hand always shows; "Don't ask" always hides. The name guess only decides for an activity with no sets. Distance: the keypad shows once the activity has logged a distance; with sets but none, "+ Distance" opens it for that set; no sets yet falls back to the name guess. Bands: the Load sheets (weight screen and reps screen) start with "Your bands", the band names used on this activity, newest first, one tap each.
**Why:** Tim's 2026-12-09 principle (entry above), and his ask that grip be visible and learned from past entries.
**How to apply:** `activityUsageFor`, `gripVisibleFor`, `distanceVisibleFor` in `index.html`; check `tests/headless/usage-shapes-screen.cjs` (fails on `main` before, passes after, WebKit and Chrome). Demo runs never logged a distance, so the demo shows "+ Distance" on them; that's the rule working.

### 2026-12-09 — Screens adapt to how this activity has been used
**What:** Tim's principle: what a logging screen shows for an activity is decided by what the user has already used on that activity (a weight, a grip, a distance and the like), not by a fixed setting or a name guess alone. Something used before shows, filled in from last time; something never used stays out of the way behind a small "+" that, once used, makes it show from then on.
**Why:** Tim, 2026-12-09: "I love that idea of the screen that you see being dynamic to the activity, based on how the user has used the capability of that activity."
**How to apply:** Name guesses stay as a first hint for new activities; the user's own history wins. A user's explicit "Don't ask" still hides a thing. Built 2026-12-09 for the load default, grip, distance and bands (entry below).

### 2026-12-09 — A new set starts with the load of the activity's last set (merged to `main` at Tim's go-ahead)
**What:** Tim asked for a default that learns from past sets ("if the past three sets of any activity are one thing like body weight, then the next one should obviously be body weight unless it's changed"). Log a set (the log screen's gold button, routines, and a daily card's first Add Set) now looks at the activity's most recent set up to the day being logged. Bodyweight, a band or no load goes straight to reps or the timer with that load; a weight opens the weight screen at that weight and mode. The activity's own weight setting is used only when it has no sets yet. The reps screen's Load chip (Bodyweight / No load / Add weight) changes it in one tap. This covers both halves of Tim's rule: three bodyweight sets start the fourth as bodyweight, and a change carries forward.
**Why:** Before this the activity's fixed setting decided, so a weighted activity done bodyweight kept opening the weight screen, and a bodyweight activity done with a belt kept skipping it.
**How to apply:** `startingLoadFromHistory` / `openSetFromHistory` in `index.html`; check `tests/headless/load-from-history.cjs` (fails on `main`, passes here, WebKit and Chrome). Add Set on a card with sets today already followed the last set; unchanged.

### 2026-12-09 — Log screen leads with a gold "Log a set" and offers History / Notes / Edit; distance is a keypad (merged to `main` at Tim's go-ahead)
**What:** Tim picked option B and keypad A from the 12-09 mockups. (1) Tapping an activity in Add Activity already opened its log screen; that screen now leads with one gold "Log a set" button (plus mark, and "Last · 65 lbs × 13 reps · Nov 7" under it), then History · Notes · Edit, then the lock-weight / lock-reps / Both row. Edit works for an activity with no card that day and logs nothing; "Delete all sets for today" is hidden there. Closing History / Notes / Edit returns to the log screen; an Edit action goes to its own screen. The old separate "Open Notes" button for no-measure activities became the Notes link. (2) The distance drag ruler is gone: a keypad where digits fill from the right with two decimals (3, 1, 0 reads 3.10), Clear, backspace, the mi/km switch, and a gold "Same as last" when there is one.
**Why:** Tim, 2026-12-09: the user has to be able to edit an activity without creating a set to reach it from the daily view; he wanted the gold button more compelling; "the drag UI for the miles sucks".
**How to apply:** Check `tests/headless/log-screen-and-distance.cjs` (fails on `main` before this, passes after, WebKit and Chrome). Edits reached from the log screen build their target from the database, not from the day's cards (`onAction` fallback in App). Don't bring back a drag control for distance.

### 2026-12-09 — The weight screen shows how a set is loaded, and a bar's total can be typed (merged to `main` at Tim's go-ahead)
**What:** At Tim's ask ("fix the multi exercises like skull crushers… input the total weight manually… toggle between them in a very easy manner… from the very initial screen"): the hidden "Fixed weight ⌄" dropdown is gone. The weight screen now shows a three-way toggle, Total · Bar + plates · Per hand. In Bar + plates mode the bar choice (45 bar, EZ 20, Other bar with its weight field) sits right under it, and the "= N lbs total" line is a field: typing 70 on a 45 bar sets 12.5 per side. Switching from Bar + plates to Total carries the whole weight over, so a 70 lb fixed barbell from the rack is Total → 70 → ✓ and logs as plain "70 lbs". A total under the bar's own weight says to use Total. The screen still opens in whatever mode the last set used.
**Why:** Skull crushers and similar are done with a fixed rack barbell one day and a loaded bar or dumbbells the next; the dropdown hid the switch and bar mode only took plates per side.
**How to apply:** Check `tests/headless/weight-mode-toggle.cjs` fails on `main` and passes on the branch (WebKit and Chrome); the four 12-08 checks still pass. Buttons painted by the app's squircle painter must not transition `background-color` (a mid-transition read dropped the plate). Not yet on a phone.

### 2026-12-08 — Four phone bugs fixed (merged to `main` `61fdf3b` at Tim's yes, live on fit-logs.vercel.app the same day)
**What:** At Tim's ask: (1) a day with no date record and no weekday record no longer stops the day from loading (`hasOwn` on a missing record threw); the crash screen is now readable with a Reload button. Tim's "tapped Leg Curl and the screen went dark" did not reproduce with the sample data in WebKit or Chrome. (2) Taps inside an open activity card (Both, Add Set, a set chip) no longer bubble to the header and close it; the end-of-close "nudge" was an 8px margin collapsing out of the card the instant its padding hit 0, now padding plus an animated card margin with the same gaps. (3) The day-sheet split tab's plate is the button itself (no `scale(0.85)` artwork) and `FitLabel` shows "Mobility Day Activities", then "Mobility Day", then the name with an ellipsis, whichever fits. (4) Past days read their split again: since 2026-10-07 a past day read only the legacy `__split_<date>` note, written only when a split was set on an already-past day, so splits picked on the day and days that followed the weekday plan vanished at midnight. The data was still on the date records. Order now: the date's own record, an older split routine it points at, the legacy note, then the weekday plan back to when that weekday was set (`setOn`, or 2026-11-23 when Tim set them all by hand). Changing a weekday first writes the old split onto past dates that were showing it; renaming a split carries to weekday and date records.
**Why:** Tim, 2026-12-08: "The splits are getting lost!! … PLEASE FIX THIS NOW!", "fix it ONCE AND FOR ALL!!!", and he hates the close nudge.
**How to apply:** Checks in `tests/headless/` (README there); each failed on `main` `8fe84e5` and passes on the branch, WebKit and Chrome, at 320-430px. Splits that looked lost come back on their own; nothing on the phone needs re-entering. Never read a past day's split from the legacy note alone. Never draw a control's plate smaller than its label. Never put a collapsible margin on the last child of an animated card.

### 2026-11-29 — STATUS trimmed under the 40 KB limit
**What:** At Tim's ask, this file went from 146 KB to 34 KB. Older Decisions moved word for word to `_docs/status-archive/DECISIONS-2026-09-29-to-2026-10-08.md`, with pointers left here. Open work was not touched.
**Why:** Tim set a 40 KB limit for STATUS files the same day (`Claude Context/STATUS-SCHEMA.md`); no model reads a file this size whole.
**How to apply:** the archived decisions still hold unless a newer one here replaces them. A script checked that every line of the old file is in exactly one of the new files, and that Triage would see the same open work; only link targets changed.

### 2026-11-23 — Routines are a separate lane from splits

**What:** Tim: a routine is a special checklist such as a morning routine or a whole-day routine. It is not a muscle-group split and is not limited to fitness (reading or similar is fine). Items are any activity the user creates (Tim chose this over free-text checklist items). Routines sit in their own lane and are started by the user; they are not assigned to weekdays by default. Splits stay on weekdays as Split assignments.

**Why:** Splits and routines were competing for one weekday slot, and Split Day and Rest were being modelled as routines (which is how the auto-made routines arose).

**How to apply:** Built and merged 2026-11-23. Do not add free-text checklist items. See Front Burner "Routines as their own lane".

### 2026-11-23 — The app never makes a routine: assignments hold the split themselves

**What:** The routine migration is deleted. Choosing a split or Rest for a weekday or date now stores the split on the `week` / `dayRoutines` record (`split: 'push'` or `'__rest__'`, `routineId: null`); a read-only stand-in is built when needed (`assignmentRoutine`). The CSV importer does the same. Only the New button writes to `routines`. One-time "Clear hidden routines" (Settings → Data) converts leftover `auto` / `rt_mig_` routines and keeps their weekday splits. Test: `tests/no-auto-routines.js` (fails on `main`, passes here).

**Why:** Tim never asked for routines and was disturbed that the app made them (2026-11-23).

**How to apply:** Never write to `routines` except from an explicit create action. Old backups with routine-pointing assignments still import. Merged to `main` 2026-11-23. Verified in the Browser pane on a fresh database; Tim checked the Vercel preview on his phone before merging.

### 2026-11-23 — Finish the weekday builder before day-specific routines

**What:** Tim decided the weekday builder is finished first; day-specific routines come after it.

**Why:** Tim's call at the 2026-11-22 check-in follow-up; day-specific routines build on the weekday model.

**How to apply:** Do not start day-specific routine work until the weekday builder is done. The stray-routine list (audit D-6) is still owed by Tim and stays under Questions; nothing has been cleared or deleted.

### 2026-11-15 — "Not deployed" is never left standing in STATUS

**What:** `main` auto-deploys. An entry may say "not deployed" only while the work is uncommitted. The chat that pushes it rewrites that line to the commit hash in the same change.

**Why:** The 2026-11-15 audit found more than twenty entries still saying "local" or "not deployed" for work that had been live for weeks, including two Front Burner items gated on a deploy that had already happened.

**How to apply:** Before any push, search STATUS for "not deployed", "uncommitted" and "not committed" and correct each line the push makes untrue. Approved by Tim 2026-11-20.

### Older decisions
Entries from 2026-09-29 to 2026-10-08 moved word for word to [`_docs/status-archive/DECISIONS-2026-09-29-to-2026-10-08.md`](_docs/status-archive/DECISIONS-2026-09-29-to-2026-10-08.md) on 2026-11-29, the four 2026-10-14 entries (search suggestions, no rings or edge accents, Create activity button and one split row, daily card motion recipe) to [`_docs/status-archive/DECISIONS-2026-10-14.md`](_docs/status-archive/DECISIONS-2026-10-14.md), and the 2026-10-27 / 2026-10-30 entries (app never assigns splits or makes routines; name-based split guess, gold means logged, "+N more"; demo families) to [`_docs/status-archive/DECISIONS-2026-10-27-to-2026-10-30.md`](_docs/status-archive/DECISIONS-2026-10-27-to-2026-10-30.md), all on 2026-12-09 (STATUS size limit). They still hold unless an entry here replaces them.

## Open

- **"Leg Curl turned the screen dark"** (2026-12-08) did not reproduce with the sample data. Needs from Tim: where he tapped it (daily screen card, day sheet list, or search) and on which date, or a CSV backup from his phone to replay.

## Front Burner

- **Audit fixes Tim accepted 2026-11-20** (details: `_docs/audit-2026-11-15/REPORT.md`; run in this order, one branch and Vercel preview each, merged to `main` only on Tim's yes):
  1. **Backup that restores** (audit D-3, section 3.3, S-5, S-6): stop exporting stray `confirmed_` bodyweight rows and stop import clearing confirmations; add grip, pair links, family records and the missing preferences to the CSV; import must not stamp today with the backup's old bodyweight or reset the unit. Done when an export-then-import round trip on demo data matches field by field. **Checked 2026-11-23** on demo data (Browser pane): sets, notes, activities, families, routines, weekdays, bodyweight, unit, presets and categories match; pair links and grip survive. Differences: set `createdAt` and note `updatedAt` are re-stamped on import, and the legacy `templates` store is not restored. **Merged to `main` 2026-11-23 (`f527a88`, `2c6aa8b`); Vercel deploys it.**
  2. **Bodyweight is no longer copied into each new day** (D-2). Tim said yes to stopping the pre-fill. Cleaning the stray rows already on his phone needs Tim.
  3. **History / Notes / Edit on an open activity card to 44px** (section 3.6), then measure the screens the audit skipped.
  4. **Demo never expires**: dates shift forward at load time (Tim chose this 2026-11-20).
  5. **Specs corrected to match the app** (audit item 10): done 2026-11-20 in ROUTINE-SYSTEM-SPEC, FAMILY-SYSTEM-AND-PICKER-SPEC and TOUR-SPEC.
- **Routines as their own lane** (decided 2026-11-23; merged to `main` 2026-11-23 at Tim's go-ahead, before a phone check): routines are activity checklists only, started by the user, separate from weekday splits. A date holds its split and a started routine independently (`dayRoutines`: `{date, routineId, split}`). Split Day / Rest choices are gone from the routine editor (older ones show "Turn into a checklist routine"). Weekdays take splits only. Checked in the Browser pane on a fresh database; not on a phone.
- **"IDFK" button** for gym moments when you don't know what to do: suggests a workout from your
  history. Background: "IDFK workout helper" below.
- **Opt-in cadence reminders** ("remind me if I haven't done this in 2 weeks"). Background:
  "Opt-in cadence reminders" below.
- **Bundled activities** (supersets/circuits). Tim wants this soon (2026-10-06) even though the
  earlier advice was not to build a generic bundling system yet. Settle the open design questions
  with Tim before building. Background: "Paired / bundled activities" below.
- **Smart per-set weight buttons** (iterative design). Explore how the activity's recent weight
  range and set position could inform likely choices. Keep the existing “Last” value distinct and
  every suggestion optional; settle the interaction with Tim before building recommendation logic.
- **Smarter activity search** that understands synonyms, not just exact names. Background:
  "Retrieval follow-ups from the 09-07 pass" below.
- **Auto-sort new activities into splits** when they're created; the prototype is mostly done.
  Background: "Activity-to-split classification" below.
- **Code tune-up and leftover fixes.** One item for Tim. Claude owns the detailed list in these
  Background sections: Remaining unguarded database calls, IndexedDB migration path, Feedback
  endpoint hardening, Deliberately not changed on 08-14, Bodyweight unit-aware storage, Modifier
  storage shape, Verify the 08-14 correctness pass, Desktop phone-frame consistency, Duplicate
  merge flow, Set-screen and Bar-screen follow-ups.

## Back Burner

Tim chose to keep these, but not soon (sorted 2026-10-06).

- **Settle the name** ("Tim's Logbook" working name; keep `fit-logs.vercel.app` or not).
  Background: "Naming / brand cleanup" below.
- **Onboarding tips, Part B** (four just-in-time hints). Background: "Onboarding tour — Part B" below.
- **Warm-up helper.** Background: "Warm-up adjuster" below.
- **Exercise-database / API research.** Background: "API / data enrichment research" below.
- **Color overhaul** stays parked. Background: "Color overhaul parked" below.

## Questions

Audit items not yet accepted or dropped (2026-11-20), and approvals Tim still owes.

- **Hidden routines already on the phone** (audit D-6). Tim deleted every visible routine by hand 2026-11-23 and set all weekday splits himself. Hidden `auto` routines can remain; branch `no-auto-routines` adds Settings → Data → "Clear hidden routines" (appears only if any exist; keeps weekday splits). Pending Tim's check on the Vercel preview and his yes to merge.
- **Log Coach sends the day's workout to Groq, and the key and chat sit in localStorage** (audit V-1, V-2). INTENT says neither happens. Tim to pick: amend INTENT as was done for feedback and move the key to IndexedDB, remove the feature, or keep it behind an explicit "this sends workout data" confirmation.
- **Leftovers** (audit section 5): `#tour` test trigger, unused merge-search modal, eight dead functions, then the legacy `templates` store and `__split_` notes still being written. Scheduled last; the legacy writers are a data change, not cleanup.
- **The four app names** (audit item 12). Folds into Back Burner "Settle the name".

## Background for the work above

Reference detail for the Front and Back Burner items. **Not a to-do list:** nothing here is open
work unless an item above points to it. The repeated "not exercised on a phone" notes below are
historical. Tim tests on his phone constantly (2026-10-06), so they are not a separate task.


### Set-screen follow-ups from the 09-14 pass

- **Stale note (2026-11-20 audit correction):** the timer screen has been rebuilt twice since this section was written (2026-10-07 and 2026-10-27). Only the inline `GripField` bullet below still holds (`index.html:9932`).
- **Timed Duration still has the old inline controls.** `RepPickerModal` now uses compact Load/Grip sheet triggers, but `TimedDurationModal` still renders the inline `GripField`. Decide whether its logging speed warrants the same pattern.
- **The `LAST` strip has no bar-activity variant.** On a barbell activity it reports the stored total, which is correct, but it does not say "total" the way the stepper's confirm button does. Worth a word if it ever reads ambiguously next to the plates line.
- **Not exercised on a phone.** Verified in a desktop browser at a 375×812 viewport against the demo dataset: first-log auto-expand, the vibe hint arming and retiring on first touch, both sheets opening and dismissing, and the `LAST` strip reading `Sep 12 · 2 days ago`. Fold into the standing device-verification pass.

### Demo follow-ups

- **Not exercised on a phone.** Verified in a desktop browser at a 375×812 viewport. The import writes ~3,500 sets; check how long that takes on an actual iPhone before showing this to anyone, and whether the "Loading…" state is honest enough at that speed.
- **The demo has no bodyweight-unit story.** `__BODYWEIGHT_DAY__` rows now seed dated bodyweight entries; if bodyweight ever becomes unit-aware (see below), the seed data needs a unit per record too.
- **Refresh horizon passed: the seed ended on 2026-11-09.** The sample log still loads but shows nothing newer. Tim accepted the fix on 2026-11-20 (see Front Burner): the demo's dates shift forward at load time so it never expires. This reverses the 2026-09-04 decision not to shift dates; record it as a new decision when it is built.
- **Exiting is irreversible by design and has no confirm step.** Tapping "Start my own" deletes the demo immediately. That is correct — nothing of the user's is at risk — but if a future version lets people log into the demo, it needs a confirmation.

### Bar-screen follow-ups from the 09-03 pass

- The old 45-lb Plate Pairs shortcuts are hidden for bar activities; verify the new added-weight and expandable bar-math flow on a physical phone.
- **Bar presets are lbs-labelled.** `Barbell (45 lbs)` and the new `EZ Bar (20 lbs)` follow the existing lbs-only bar copy in the create form. A kg user gets a bar stored as `20` and read back in kg. The `barbell` preset already resolves per-unit at log time (45 lbs / 20 kg); `bar-custom` does not. Decide whether custom bar weights need a stored unit before this matters.

### Verify the 08-14 correctness pass on a real device

- Source audit: [`_docs/CODE-AUDIT-2026-08-13.md`](/Users/cubicleaf/Documents/Fitness-git/_docs/CODE-AUDIT-2026-08-13.md). The four decisions dated 08-14 landed together and are **unshipped and untested on hardware** — verified only by syntax check, ESLint parity with the pre-change baseline, a headless jsdom boot against `fake-indexeddb` (app rendered, error boundary not hit, all 31 `dbOps` methods returned their original shapes), and a CSV round-trip through the real parser. Nothing was exercised on a phone.
- Before deploying: log a set, navigate days, export CSV and reimport into a throwaway browser profile, and confirm the export still opens cleanly in a spreadsheet.
- [Likely] Failures that were previously invisible will now raise a toast. A new toast is not automatically a new bug — it may be a pre-existing failure becoming visible for the first time. Read the console before treating one as a regression.

### Remaining unguarded database calls

- Roughly 100 `await dbOps.*` calls still have no local `try/catch`. The global `unhandledrejection` handler now makes them visible, but it cannot repair the half-finished function — the screen can still end up stale while showing an error toast.
- Highest-value remainders by call count: `setStoredBodyweightForDate`, `migrateActivityModel`, `handleSaveTemplate`, `handleLogSet`, `loadHistory`, `duplicateLastSet`. Wrap opportunistically when touching them rather than as a dedicated sweep.

### IndexedDB migration path

- `request.onblocked` and `db.onversionchange` now exist, but `onupgradeneeded` still only creates missing stores. There is **no version branching and nowhere to transform existing records.**
- Database version 4 and a real boot migration exist since 2026-10-02 (`5800a96`; `index.html:4031`). They are still what **Bodyweight unit-aware storage** and **Modifier storage shape** need, but the "version 4 and a real migration" prerequisite is met (2026-11-20 audit correction).

### Feedback endpoint hardening

- `POST /api/feedback` is public and unauthenticated with a honeypot but no rate limit, and forwards up to ~5.6 MB of base64 to Resend per request. Cheap to abuse for quota burn or inbox flooding; low likelihood at current obscurity.
- Deliberately not fixed on 08-14: serverless in-memory rate limiting is unreliable across instances, so this needs a decision about approach (shared secret, Vercel edge config, or accepting the risk).

### Deliberately not changed on 08-14

- **`ReactDOM.render` → `createRoot`.** Legacy mode means no automatic batching outside event handlers. The migration is two lines but changes render timing across a 12,900-line app (18,961 lines by the 2026-11-15 audit) with no test suite; it needs a real device session to validate, not a blind edit.
- **Dead code** — `GripPromptModal`, `IconChevronDown`, `formatSetDisplay`, `exerciseInSplit`, `isLikelyGripRelevant`, `MOOD_GRADIENT`, `handlePairWith`, `longPressRef` and several unused state setters. Left in place because some may be scaffolding for queued work; deleting is a judgement call about intent, not a correctness fix.
- **Four remaining `exhaustive-deps` warnings** (countdown timer, notes-modal loaders ×2, calendar `dates`). Each needs a decision about whether the effect should re-run, which changes behavior. The `unit` one was fixed because the filter provably compared against a stale value.

### Bodyweight unit-aware storage

- The bodyweight editor now follows the selected `lbs`/`kg` preference for its label and input, but existing bodyweight records are currently stored as bare numbers without the unit used at entry time.
- Before changing the preference to perform conversions, add a dated per-record unit field and a migration rule for legacy values; otherwise an old `170.6 lbs` value can be relabeled incorrectly as `170.6 kg`.

### Modifier storage shape

- Grip is stored as flat top-level fields on the set (`set.gripType`, `set.gripWidth`). _docs/activity-model-history/GRIP-QUALIFIER-IMPLEMENTATION-SPEC.md proposed nesting under `set.qualifiers`.
- Fine for one modifier family. A second family (stance, tempo, handle) means more loose top-level fields and no generic "does this set carry any modifiers" check.
- Cheap to nest now (read both shapes, write the new one); expensive once a second family exists. Deliberately deferred on 07-31 as a schema change with no same-day user-visible benefit.

### Duplicate merge flow

- Prevention is now trustworthy, and both Edit → Merge Into Another Activity and Add Activity search → Merge activities provide confirmed repair paths for duplicates that already exist.
- Scope shrank on 07-31: modifiers absorb the grip-variant pressure, so what remains is typo/spelling duplicates only.
- Open follow-up: decide whether merge should gain undo/tombstones. Sets and sessionNotes both key off `exerciseId` (indexes at ~1836–1866); a hidden `mergedInto` pointer could make the operation reversible, but the current confirmed merge is intentionally destructive.
- Note the inverse problem has no solution: a user who logs plain "Row" for months and later wants underhand sets separated cannot split retroactively, because the data was never captured.

### UI surface glossary and LLM explanation contract

- [Certain] The maintained glossary is [`UI-SURFACE-GLOSSARY-AND-LLM-PLAN.md`](/Users/cubicleaf/Documents/Fitness-git/_docs/UI-SURFACE-GLOSSARY-AND-LLM-PLAN.md).
- Open work is to keep mapping every major screen and control to its user-facing name, code name, purpose, state transitions, deterministic authority, and coach-explanation boundary as new surfaces ship.
- Future LLM coach, field-note, and favorite-recipe work should consult this glossary instead of inventing names or treating model output as application authority.

### Naming / brand cleanup

- Working name: **Tim's Logbook** until further notice.
- Not yet done:
  - Decide whether the live URL remains `fit-logs.vercel.app` for now.
  - Run a basic clearance screen before public/serious distribution: USPTO Trademark Search, app stores, domains, Google/common-law use, GitHub/social.
  - Rename visible app copy/title/meta tags only after the current local changes are committed/pushed.
  - Decide whether repository/folder/deploy metadata should remain Fitness/Fit Logs internally or move to Tim's Logbook later.
- Caution: "Tim's Logbook" is a safer-feeling working name, not a legal opinion or clearance result.
- Four names are in the app today (2026-11-20 audit correction): page title "Fitness Tracker", header "FITNESS" (since 2026-10-07), feedback copy "Fit Logs", manifest and coach prompt "Tim's Logbook". Settle the name before renaming any of them.

### Color overhaul parked

- Parked after the 2026-09-30 palette mockups; Tim chose to keep the current app colors and change the shapes instead. Do not treat the older gold/cream proposal as a current retheme request.
- Current artifact: `webdev/_docs/build-specs/fit-logs-gold-cream-aesthetic-build-spec.md`.
- Proposed WDM directions:
  - Candlelit Logbook — HF-faithful gold punctuation, cream readability.
  - Cream Ledger — dark shell with cream raised cards.
  - Antique Brass Utility — gold/brass active controls; deliberately riskier.
  - Ambient Ember — subtle moving HF-style atmosphere behind glassy UI.
  - Bone + Burgundy — most usability-forward, lightened card surfaces.
- Constraint: source app should not be rethemed until a WDM mockup is built and Tim chooses a direction/hybrid.

### Desktop phone-frame consistency

- RESOLVED 2026-07-16 for all `.modal` surfaces (the Add New Activity offender included): fixed-position modals now carry `max-width: 430px; margin: 0 auto`. See Decisions.
- Still open: verify on a real desktop pass that no OTHER fixed-position surface escapes (three inline confirm-overlays dim full-bleed by design — their content cards are narrow, but eyeball them). Any new fixed-position element must get the same cap.

### Paired / bundled activities

- Confirmed 2026-10-07: the existing two-activity timed pairing logs one shared duration and creates an entry in each activity's history. The broader bundle ideas and questions below are separate from that settled shortcut.
- Idea: allow multiple activities to be grouped into one bundle, pairing, superset, circuit, or recovery block.
- Strong fit cases:
  - Supersets/circuits where the grouped items are simple and repeated together.
  - Timed or low-detail activities where logging every sub-detail would be silly.
  - Recovery/lifestyle blocks such as sauna plus another lightweight activity.
- Weak fit cases:
  - Heavy lift pairings where each movement needs its own weight, reps, warm-up, rest, and progression history.
  - Anything that obscures "last time" for the individual activity.
- Current recommendation: do not build a generic bundling system yet. First evaluate a narrower "timed bundle" or "routine block" concept where sub-items do not need complex set-level logging.
- Open questions:
  - Is the bundle itself logged as an activity, or is it only a shortcut that creates multiple activity entries?
  - Should bundled activities share notes/timing, or keep separate histories?
  - Would a broader bundle help during a workout, or mainly help summarize what happened afterward?

### Opt-in cadence reminders

- Idea: let the user mark specific activities as important and choose a cadence such as "remind me if I have not done this in 2 weeks" or "1 month."
- Must be opt-in, not automatic.
- Possible surfaces:
  - During activity creation/editing as an "importance/reminder" setting.
  - In activity detail/history as "remind me if this goes stale."
  - In Settings only for reviewing all reminders, not as the only place to create them.
- First-version recommendation: activity-level setting plus a small in-app reminder surface. Avoid push notifications until usage proves they are worth the extra permission/annoyance.
- Open question: should reminders apply to exact activities only, or to movement families/variations once those exist?

### Retrieval follow-ups from the 09-07 pass

- **Semantic synonyms are still unmatched.** Searching `bench` does not find `Smith Chest Press`, and `tricep` does not find `EZ Skullcrusher`. Deliberately out of scope: a synonym table is a maintenance burden and guesses at intent. Revisit only if real use shows it matters.
- **The alias table is small and hand-written** (`ACTIVITY_SEARCH_ALIASES`): db, bb, kb, ohp, rdl, sldl, bw, bp, dl and a few body-part stems. Add to it when a real miss shows up rather than pre-emptively.
- **Not exercised on a phone.** Fold into the standing device pass.

### Related Activities and retrieval reliability

- The consolidated flow is live; a physical-phone session remains open.
- The released follow-up lets a person review multi-activity groups from the picker and explicitly clean up one-activity groups from Settings → Data. Tim's phone-local legacy Run links cannot be inspected or repaired from this workspace; review those members on the phone before changing them. This cleanup control is included in production `main`.
- An activity owns its exact history, notes, presets, categories, and load behavior. A family is an optional named umbrella. A variation is an activity’s relative role inside Related Activities, not another storage entity.
- Related Activities is the only management surface, reached from Activity Context → Edit. The Add Activity picker presents a full-row family button and a variation-selection sheet that includes only in-split activities. Duplicate merging stays separate and is the only flow that combines histories.
- Search stays activity-name-only; search covers the whole library, while a non-All split narrows browsing only (2026-09-25 decision; `index.html:6191-6196`; the code comment just above it still says "hard boundary" and is wrong); qualifying logged-set count followed by alphabetical name orders eligible activities. Do not restore older metadata search guidance from historical decisions.
- The canonical implementation contract is [FAMILY-SYSTEM-AND-PICKER-SPEC.md](/Users/cubicleaf/Documents/Fitness-git/FAMILY-SYSTEM-AND-PICKER-SPEC.md). No automatic grouping on ordinary creation or boot.

### IDFK workout helper

- Idea: a button for "I don't fucking know what to do" moments at the gym.
- Jobs it could do:
  - Suggest today's workout based on recent history.
  - Respect the current split, if one exists.
  - Ignore the split when the user explicitly wants freedom.
  - Offer "repeat something recent" without forcing the user to hunt through history.
  - Teach or explain split concepts when the user wants guidance.
- Advisor note: this is a promising direction because it uses the app's private history to remove decision friction. It should not become a chatbot-shaped fog machine.
- First-version recommendation: make it a simple chooser with 3 paths:
  - "Use my split"
  - "Ignore split, suggest something balanced"
  - "Repeat a recent good workout"
- Dependency: needs enough real workout history, or a seeded demo persona, to feel credible.

### Activity-to-split classification

- Try the live creation flow on a physical phone; browser checks cover selection protection, persistence, layout, logging, and export/import.

- Finish source review and resolve the prototype’s 20 remaining real-log abstentions using its name-review report, then evaluate a frozen version against fresh independently labeled cases while the user-authorized helper is live. See [`_docs/split-classifier/README.md`](./_docs/split-classifier/README.md).
- Scope is assigning an activity to user-defined splits during creation, not choosing today's workout or correcting workout behavior. Explicit user choices remain authoritative.

### Warm-up adjuster

- Idea: offer warm-up adjustment or suggestions.
- Current status: interesting but high risk for scope creep.
- Advisor note: warm-up help is only useful if it appears exactly when needed and requires almost no mental overhead. Otherwise it becomes another thing to manage before lifting.
- Possible future shape:
  - "First working set heavier than usual?" prompt.
  - Optional warm-up set suggestions based on last logged working weight.
  - Hidden unless the user chooses a lift where warm-up is relevant.
- Recommendation: backlog only; do not build before phone-frame consistency, activity flow validation, and recommender cleanup.

### Onboarding tour — Part B (coachmarks)

- Part A shipped 2026-09-06: seven spotlight steps, offered after the demo loads, replayable from Settings. See the dated decisions and TOUR-SPEC.md.
- **What remains is Part B: four just-in-time coachmarks** on the user's own empty log — first Add Activity, first set logged, first activity with past history, first Notes view. Each is a single tooltip with its own `wp_coach_*` flag, armed when the demo is cleared. Anchors `log-row` and `notes-tab` already exist and are currently unused by Part A. Spec: TOUR-SPEC.md §5.
- Advisor note from the original spec still stands: do not perfect onboarding before the core logging loop is validated by real use. Part B is genuinely optional until more than one person uses the app.
- Unrelated but found during the tour build: the activity History tab puts a **"Delete Permanently"** button high on screen for an activity with little history. The demo landing-day fix pushed it below the fold, but it is worth reviewing on its own merits.

### API / data enrichment research

- Idea: research APIs that could plug into Fit Logs.
- Possible areas:
  - Exercise databases.
  - Muscle group / movement taxonomy.
  - Equipment metadata.
  - Health platform export/import options.
  - AI-assisted activity classification or suggestion.
- Constraints:
  - No runtime external dependencies unless there is a very strong reason.
  - No accounts/server/subscriptions for the core app.
  - Any API must not compromise the local-first, fast logger identity.
- Advisor note: useful research, but likely not an immediate build dependency. The app's differentiator is frictionless personal history, not becoming a thin UI over somebody else's exercise database.
