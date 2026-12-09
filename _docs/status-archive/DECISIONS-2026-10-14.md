# Fitness decisions, 2026-10-14

**Moved word for word from `STATUS.md` on 2026-12-09** (STATUS size limit, `Claude Context/STATUS-SCHEMA.md`). Only link targets were changed, so they still work from this folder. Paths in backticks are relative to the project root.

**These decisions still hold** unless a newer entry in `STATUS.md` Decisions replaces them. They are not open work.

### 2026-10-14 — Ship actual-library search suggestions

**What:** Recent four when blank; strong saved-name matches while typing; View all retains complete search results. The approved panel covers the split row.

**Why:** Tim reviewed the WDM study and authorized shipping it.

**How to apply:** Use actual set-history dates for recency. Keep exact/prefix ranking above frequency, the existing local matcher and threshold 650 for suggestions. Avoid speculative names, inferred families, duplicate underlying result lists, or logging on selection. Keep query context, full-result access, mobile keyboard sizing, and independent portal cleanup.

### 2026-10-14 — No rings or edge accents; narrow overflow cue

**What:** Enforce Tim's permanent focus-ring and decorative edge-accent bans throughout the app; use a 10px right-edge fade only on overflowing history set strips.

**Why:** Native Safari focus and several authored focus outlines remained, while a percentage fade hid valid set data too early.

**How to apply:** Retain native focus and ordinary field borders; use fill or whole-control brightness as a non-ring cue. Do not add outline/ring shadows or status stripes through CSS, inline styles, SVG decorations or pseudo-elements. Supplied icon artwork and normal layout separators are separate. Keep the set-overflow measurement and full-set peek, with a fixed 10px fade at the strip's actual right boundary.

### 2026-10-14 — Explicit creation action and one scrolling split row

**What:** Use a filled button labeled “Create activity” and a single horizontally scrolling split rail in Add Activity.

**Why:** Tim found the bare creation icons insufficiently recognizable and requested one row for the splits.

**How to apply:** Preserve the existing icon pair and squircle system, 44px targets, independent horizontal scrolling, and selected-split visibility. This replaces the earlier requirement to show every split without horizontal scrolling on this screen.

### 2026-10-14 — Preserve the exact daily activity motion recipe

**What:** Apply Tim's recovered 700ms “Space, then contents” recipe to main daily activity cards, including 100ms staging and 6px content travel.

**Why:** The selected motion never reached the app; earlier implementation and documents disagreed. Independent animation ownership also removes reversal and multi-card closing races.

**How to apply:** Use `ACTIVITY_MOTION` / `ActivityMotionCard` and [`_docs/MOTION-AND-INTERACTION.md`](../MOTION-AND-INTERACTION.md). Preserve the complete timing/lifecycle contract when changing the renderer; do not substitute generic animation defaults. Verify actual browser timing and interrupted transitions. Dialog lifecycle work remains separate.
