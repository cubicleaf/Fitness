# Playwright smoke tests

The app has no runtime npm dependencies. These tests are for local checks only.

```bash
npm install
npx playwright install chromium webkit
npm test
```

`npm test` starts a local static server and runs Chromium and WebKit at 390×844.

The first five tests cover the empty home screen, split assignment, the rotation card, logging a set, and calendar/settings/export. They pass on current `main`.

The last four tests lock the bug-hunt fixes: split highlight, double-tap logging, negative bodyweight, and long split names. They fail on current `main` until those fix PRs land.
