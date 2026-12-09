# Headless checks (added 2026-12-08)

Each script loads `index.html` headless through Playwright routing (no server, no window, no sound, outside requests blocked), runs one journey and exits 1 on failure. Screenshots land in the folder you run from.

```bash
cd ~/Documents/Fitness-git/tests/headless
ENGINE=wk node card-both-and-close.cjs   # Both keeps the card open; the close has no snap at the end
ENGINE=wk node split-tab-fits.cjs        # day-sheet split tab label stays inside its plate, 320-430px
ENGINE=wk node past-splits-kept.cjs      # past days keep their split; weekday changes keep history
ENGINE=wk node run-no-auto-routines.cjs  # tests/no-auto-routines.js
ENGINE=wk node weight-mode-toggle.cjs    # Total / Bar + plates / Per hand on screen; typed bar total; 70 lbs fixed bar logs as 70 (2026-12-09)
ENGINE=wk node log-screen-and-distance.cjs # gold Log a set with last time; History/Notes/Edit with no set logged; distance keypad (2026-12-09)
ENGINE=wk node load-from-history.cjs      # a new set starts with the last set's load, not the activity's fixed setting (2026-12-09)
ENGINE=wk node usage-shapes-screen.cjs    # grip, distance and bands show by how the activity has been used (2026-12-09)
```

`ENGINE=wk` runs WebKit (Safari's engine); leave it off for Chrome's. Playwright comes from the Codex runtime path in `harness.cjs`. Each check failed on `main` at `8fe84e5` before the fix (except the no-auto-routines one).
