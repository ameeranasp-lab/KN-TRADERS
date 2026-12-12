# Homepage first paint

The / homepage now serves the same HomeFrontDoorView opening used by the interactive page, including the actual headline, nationwide pickup CTA, rates link and quick actions. Initial HTML has company-home styling and a brand header rather than the previous general text-document wrapper. Existing useful company content and crawlable links remain below it.

BusinessBoundary eagerly imports BusinessExperience instead of showing Loading KN TRADERS while fetching a separate homepage module. Other heavy logistics/property tools retain lazy loading. Pending homepage rate requests use Request quote / Indicative buying prices instead of Checking text. This does not fabricate rates or prevent error/retry handling.

The homepage rate feed still updates asynchronously. Network transfer, stylesheet delivery and database latency cannot be eliminated; the change removes the separate user-visible loading page and aligns the initial opening with the main homepage. It does not guarantee zero load time on every connection.

Moving the business shell to the entry bundle trades roughly 24 KB additional compressed entry JavaScript in the local build for removal of the homepage lazy waterfall. The initial opening is available without executing that JavaScript. No measured Core Web Vitals improvement is claimed. Existing fonts, content and canonical/indexing rules remain.

Verify first paint after deployment on a throttled mobile connection, with JavaScript disabled, and after refreshing a direct homepage link. This work does not remove appropriate loading/error states from transactional forms, private data or service integrations.

Verification: 620 tests passed across 83 files, application typecheck and scoped lint passed, production build and 19-page SEO guard passed. Headless Chromium checked the built homepage with JavaScript enabled and disabled at 320, 390 and 1440 pixels: actual opening present, one H1, no startup loading message, no horizontal overflow and no page errors. Backend responses were controlled fixtures. These checks do not measure production network speed or real-user Core Web Vitals.
