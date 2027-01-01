# Visual regression checks

Install dependencies with `npm install --no-package-lock` and install the Playwright
browser with `npx playwright install chromium`. Run `npm start` from the repository.
Open the local dashboard and choose **Try checkout example**. This compares two
synthetic checkout variants at 390 and 1280 CSS pixels without contacting a client site.
The example uses the selected percentage limit. Start at zero.

## Testing a page

1. Enter a trusted URL you have permission to inspect. Use stable sample data.
2. Choose the widths, review the approved version, and click **Save baseline**.
3. Change the page at the same address. Keep browser, fonts, OS and content stable.
4. Click **Compare now** with the same URL and width set. Width order can change.
5. Open the report or download its self-contained HTML. Each column label saves a PNG.

Each comparison covers the visible 844 px high viewport. Any change to an RGBA
channel counts once per pixel. A viewport needs review when the changed percentage
is strictly greater than the limit. A limit of 0.1 means 0.1 percent, not 10 percent.
The report rounds for display only. Changed pixels appear pink in the difference image.
Verify changes manually. Differences may be intentional, and identical screenshots
do not prove that interactions work. Animated captures are disabled where supported.
Dynamic text, loaded fonts, timestamps and late network content can still change.

## Files and privacy

The saved file path appears after capture. A baseline key is derived from the exact
normalized URL (including query and fragment) and sorted widths. Changing any of these
selects another baseline. The baseline contains screenshots and capture time.
To approve a replacement, back up and move the matching JSON file out of
`reports/baselines/`, then save again. Comparisons never overwrite the baseline.
Find older comparisons in `reports/visual-*.html`. Recent reports lists regular inspections.
The HTML includes the origin, times and embedded screenshots. Review for personal
information before sharing. Keep client evidence out of version control.

Run `npm test` for PNG and API tests and `node verify-visual.js` for a local
Chromium check using a 10 by 10 pixel change. The latter uses temporary files.

## Reviewing a comparison

Generate a new comparison after upgrading. Previously saved HTML files keep
their original layout. The summary counts every viewport with pixel changes
separately from those exceeding the tolerance. A missing button label can
still matter even if it occupies less than 0.5% of the screen.

The previews share a crop around all changed pixels, with context where
space allows. Distant changes may cover most of the image. Coordinates
are relative to the upper-left corner. Percentages always use the full
viewport. Click a preview to see the full capture. PNG links download the
original full-size images.

Choose **Compare with slider** and use the arrow keys or drag the slider.
Home shows the current capture and End shows the baseline. Press Escape
to close. The HTML works offline. **Print / Save PDF** opens the browser
print dialog with static previews. Keep the HTML for interactive review.
