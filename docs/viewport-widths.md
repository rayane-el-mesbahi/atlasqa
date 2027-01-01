# Inspecting responsive layouts

Run `npm start` and enter a trusted URL you have permission to inspect.
Select **Phone + tablet + desktop** to use 390, 768 and 1280 CSS pixels,
or type one to five distinct whole widths (320–2560), separated by commas.
Height stays at 844 CSS pixels. These are Chromium viewport sizes.
Touch input, user agents and physical devices are outside this check.

Each width adds six checks and a downloadable screenshot. Choose a width
in the HTML report to isolate its results. **Reset** restores 390 and 1280.
**Run demo** always uses the original two widths and two checkout samples.
The standalone demo is unchanged.

## Reproduce a sample audit

After installing dependencies and Playwright Chromium, run
`node verify-widths.js`. This serves a deliberately broken checkout locally,
runs the three-width preset, verifies report filtering, and checks the
original demo. Look in reports for the saved HTML and JSON files.

| Width | Expected findings on the synthetic checkout |
| --- | --- |
| 390 | Missing button label and horizontal overflow |
| 768 | Missing button label |
| 1280 | Missing button label |

The four flags describe two underlying defects. Inspect the screenshot
and confirm each finding manually. Label the results as a simulated
checkout audit if you share them in your portfolio.
