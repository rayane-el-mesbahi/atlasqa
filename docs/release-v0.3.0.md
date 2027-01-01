# AtlasQA v0.3.0

Compare layouts at up to five widths, inspect screenshot changes and investigate accessibility issues in a local Playwright dashboard.

## Try the simulated checkout

1. Extract the sample ZIP and open the three HTML reports in your browser. Each report uses synthetic data.
2. In the responsive report, filter by **Detected**. The button loses its label at both widths. The layout overflows only at 390 px.
3. In the visual report, compare the button at both widths. The same missing text can fall below the 0.5% threshold on a larger screen. Review important controls individually.
4. In the accessibility report, examine the unnamed button, unlabeled email input and low-contrast text. Three failed rules occur at two widths, producing six instances.

## Install or upgrade

Use Node.js 22 or newer. From the extracted source directory, run the following commands in PowerShell.

    npm.cmd install --no-package-lock
    npx.cmd playwright install chromium
    npm.cmd test
    npm.cmd start

Open http://127.0.0.1:4173 and choose a demo. On macOS and Linux use npm and npx without the .cmd suffix.
Existing users should reinstall dependencies for the new image comparison and accessibility modules.

## Scope

These checks cover visible Chromium viewports and selected automated WCAG 2.0/2.1 A and AA rules. Verify keyboard use, assistive technology behavior and checkout completion separately. Only test authorized pages and review local evidence for sensitive information before sharing.
