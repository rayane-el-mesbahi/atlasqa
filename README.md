# AtlasQA

[![Tests](https://github.com/rayane-el-mesbahi/atlasqa/actions/workflows/test.yml/badge.svg)](https://github.com/rayane-el-mesbahi/atlasqa/actions/workflows/test.yml) · [MIT](LICENSE) · [Release notes](docs/release-v0.3.0.md) · [Downloads](https://github.com/rayane-el-mesbahi/atlasqa/releases)

**AtlasQA** runs locally with Node.js and Playwright. Check responsive layouts, compare screenshots and investigate accessibility issues in Chromium.

**[Read the simulated checkout case study (one-page PDF)](docs/AtlasQA-Checkout-Case-Study.pdf)**

The same 3,933 changed pixels triggered a visual alert at 390 px but stayed below the 0.5% threshold at 1280 px. The case study covers four defects, their impact on shoppers and how to retest each fix.

![The checkout button loses its visible label at two widths. Pink pixels show the change.](docs/visual-v0.3.0.png)

## What a small visual change can hide

In the simulated checkout, the **Confirm order** label disappears. At a 0.5% change limit, the desktop comparison can stay within tolerance even though the action is unclear. Compare the focused previews, then check the button’s accessible name before approving the change.

| Task | How to try it | Evidence |
| --- | --- | --- |
| [Inspect a layout](docs/viewport-widths.md) | Run demo | Six checks per width, screenshots and JSON |
| [Compare screenshots](docs/visual-regression.md) | Try checkout example | Baseline, current image and highlighted pixels |
| [Audit accessibility](docs/accessibility.md) | Try accessibility example | Affected elements, impact and suggested fixes |

## Quick start

Install Node.js 22 or newer, then run these commands from the repository in Windows PowerShell. On macOS or Linux use npm and npx without the .cmd suffix.

    npm.cmd install --no-package-lock
    npx.cmd playwright install chromium
    npm.cmd start

Open [the dashboard](http://127.0.0.1:4173). Try the built-in examples without entering a URL. For your own authorized page, choose one to five widths from 320 to 2560 px. The default pair is 390 and 1280 px.

<details>
<summary>View the dashboard and accessibility report</summary>

![Local AtlasQA dashboard](docs/dashboard-v0.3.0.png)

![Simulated checkout accessibility findings](docs/accessibility-v0.3.0.png)

</details>

Keep reports private until you have checked screenshots, selectors and messages. Test keyboard navigation and screen reader behavior separately. Automated scans cannot establish WCAG conformance.

![AtlasQA responsive checkout demo](docs/responsive-v0.3.0.png)

## Technical walkthrough

Learn how AtlasQA identifies responsive layout problems,
checks basic accessibility and generates screenshot evidence.

[Read the technical article on DEV Community](https://dev.to/rayaneelmesbahi/i-built-an-open-source-web-testing-dashboard-with-playwright-to-catch-responsive-layout-bugs-4ki4)

## Contribute to AtlasQA

AtlasQA welcomes developers, QA engineers, students and
first-time open-source contributors.

Help us build a practical, accessible and reliable web
testing toolkit.

### Open contribution opportunities

| Task | Difficulty |
|------|------------|
| [Keyboard navigation tests](https://github.com/rayane-el-mesbahi/atlasqa/issues/1) | Beginner |
| [Accessible button detection](https://github.com/rayane-el-mesbahi/atlasqa/issues/2) | Intermediate |
| [Custom inspection report names](https://github.com/rayane-el-mesbahi/atlasqa/issues/3) | Intermediate |

### How to contribute

1. Choose an available issue.
2. Comment on the issue to discuss your approach.
3. Fork the repository.
4. Create a feature branch.
5. Implement and test your changes.
6. Submit a pull request for review.

### Useful links

- [Contribution guidelines](CONTRIBUTING.md)
- [Browse open issues](https://github.com/rayane-el-mesbahi/atlasqa/issues)
- [Latest release](https://github.com/rayane-el-mesbahi/atlasqa/releases/latest)

Bug reports, documentation improvements and feature
suggestions are also welcome.

---
## Reproduce the checkout example
The sample store serves two pages. The second removes the button label and sets a minimum content width of 560 px. The label fails at both sizes. The width only fails on the smaller screen.

| Page | Clear | Review | What needs investigation |
| --- | ---: | ---: | --- |
| Order review | 12 | 0 | No flags under these rules |
| Broken order review | 9 | 3 | Two label findings and one overflow finding |

Run `node verify-browser.js` after installation to serve both pages on temporary local ports, test the dashboard and refresh the two documentation screenshots. No external website is required. The built-in demo uses **Detected** for deliberately seeded failures. URL inspections use **Review** because a person should confirm each finding.



**Requirements** — Node.js 22 or newer, npm and Playwright Chromium. On macOS or Linux use npm and npx without the .cmd suffix.

## Dashboard walkthrough

Keep PowerShell open and visit http://127.0.0.1:4173 in your browser.
Click Run demo, then Open report. Expect 24 checks and four screenshot thumbnails.
Click a thumbnail to download the PNG. Try a page you own with Inspect page.
The default pair produces 12 checks and two screenshots. Review any unexpected results.
Stop the server with Ctrl+C.

The history lists the newest 25 page inspection reports by local time. Files remain on disk
until deleted. Page inspection reports include viewport screenshots, which may
contain sensitive information. Keep the server on loopback. Only use it on a
trusted computer. Do not expose it through a tunnel or network proxy.
The server permits one inspection at a time. No accounts or remote storage.

## Offline demo (no server or screenshots)

Extract the entire folder. Double-click **Open-AtlasQA.html** in a modern browser. It runs the checks inside four local frames. Filter by Detected and expand each row to see evidence. Print the filtered view to PDF or export all results to JSON.

| Demo | 390 px | 1280 px |
| --- | --- | --- |
| Order review | 6 clear | 6 clear |
| Regression sample | Missing button label and horizontal overflow | Missing button label |

Expected totals are 24 checks, 21 clear, 3 detected, 0 needing attention. The same missing label appears at both widths. Missed means an expected fault disappeared. Review means an unexpected finding. Either requires investigation.

## Playwright

Use Node.js 22 or newer. In PowerShell from this folder run

    npm.cmd install --no-package-lock
    npx.cmd playwright install chromium
    npm.cmd test
    npm.cmd run demo

If Playwright 1.62.1 Chromium is already installed for this user, the browser install step can be skipped.
For an authorized local site already running on port 3000, use

    npm.cmd run audit -- http://localhost:3000/

Each successful inspection writes a timestamped HTML report and JSON in reports/. A nonzero exit indicates an unexpected finding or a runtime error. Check the console for details. The CLI uses a fresh browser context per width and inspects the document after the load event. It follows browser redirects and rejects a changed origin after navigation. Only open trusted, authorized pages. Never put secrets in URLs. Review evidence such as page titles before sharing. No form submission or crawling.

## What the six rules cover

A nonempty title, a language attribute, exactly one H1 (project convention), alt attributes, basic button label hints and horizontal overflow. These are heuristics. They do not evaluate all accessible names, alt text quality, contrast, keyboard navigation, late-rendered content or WCAG compliance. Viewport resizing does not emulate physical devices. The offline demo and CLI share the rules. Checkout pricing logic lives separately in [Checkout Audit](https://github.com/rayane-el-mesbahi/checkout-audit).

## Contributing

Reproduce a missed defect with a minimal synthetic page. Add a failing test, update checks.cjs and rebuild with node build.js. Run the unit and browser suites before opening a pull request. Include expected versus observed results and the viewport. Exclude private data. AI-assisted initial release under MIT.
