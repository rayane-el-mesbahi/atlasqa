# Contributing to AtlasQA

Start with a small synthetic page and one behavior you can reproduce.
Describe the viewport, expected behavior and actual finding. Remove private URLs, tokens, names and screenshots from real sessions.

1. Follow the README setup and run npm test.
2. Add a regression test before changing a check. Keep checks.cjs self-contained so it also works in a browser frame.
3. Run node build.js, npm test, node smoke.js and node verify-browser.js.
4. Review the diff. The browser verification refreshes screenshots with temporary ports and times. Omit unrelated screenshot changes from your pull request.
5. Explain the user impact and any false positives in your pull request.

## Suggested improvements

- Distinguish a missing label reference from a valid aria-labelledby target. Include examples with multiple IDs and an empty target.
- Make reports easier to tell apart when two paths share an origin. Consider an optional user-defined label that keeps private paths and query strings out of history.
- Add keyboard tests for expanding a finding and changing the width filter.

Submit contributions under the MIT license.
