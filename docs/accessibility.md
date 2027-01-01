# Accessibility audit

Install dependencies with `npm install --no-package-lock` and Chromium with
`npx playwright install chromium`. Run `npm start` and open the local dashboard.

## Reproduce a checkout audit

Click **Try accessibility example** and then **Open audit**. The simulated checkout
has three deliberate problems at 390 and 1280 px. Look for these rules at both widths.

| Rule | Observation | Suggested fix |
| --- | --- | --- |
| button-name | Blank checkout button | Restore the visible Confirm order label. |
| label | Email input has no label | Associate a visible Email label with the input ID. |
| color-contrast | Pale shipping text on white | Darken the text and check contrast again. |

A repeated finding counts toward the instance total at each width. Distinct rule
counts combine widths. Incomplete results require human review and are counted separately.

## Inspect a page

Enter a trusted URL you have permission to test, select widths and click **Audit accessibility**.
Each width gets a fresh Chromium context at 844 px height. The scan runs after page load.
It covers the initial page state, so test later interactions and asynchronous content separately.
A final URL on a different origin stops the audit. Use the approved destination directly.

Download HTML or JSON from the audit panel. Use browser print to save a PDF.
Local copies are stored under `reports/accessibility-*` outside the recent inspections list.
Review selectors and messages for sensitive information before sharing.

The selected axe-core tags cover automated checks related to WCAG 2.0 and 2.1 levels A and AA.
A clean scan cannot establish conformance. Check keyboard operation, focus, zoom and screen
reader announcements manually. Repeat the same flow at the same widths after fixes.

Run `npm test` and `node verify-accessibility.js` to check the report and dashboard.
