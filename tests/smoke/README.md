# Playwright smoke tests

The app has no runtime npm dependencies. These tests are for local checks and the GitHub Actions smoke workflow.

```bash
npm install
npx playwright install chromium webkit
npm test
npm run test:regression
```

`npm test` starts a local static server and runs the smoke suite in Chromium and WebKit at 390×844. The smoke workflow runs this command only, so pull requests stay green while known bugs are still open.

The smoke tests cover the empty home screen, split assignment, the rotation card, logging a set, and calendar/settings/export.

`npm run test:regression` runs the bug-hunt locks. They fail on current `main` until the matching fix PRs land:

- current split is highlighted in the chooser
- double-tapping reps stores one set
- negative bodyweight is rejected
- a long split name keeps the other chooser buttons on screen
- deleting a split clears day and week assignments
- the open app rolls from today to the new today at midnight
- a non-backup CSV is rejected and Import does not stay stuck
