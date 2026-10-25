# Project showcase

## Admin functionality and responsive audit
- [x] Test signed-in admin tabs on phone, tablet and desktop: all four tabs and booking details fit without overflow
- [x] Fix confirmed rate, booking, control and notification defects, including server-side admin authorization for AI pricing and customer emails
- [x] Run focused regression tests (8 passed); verify rate and feature saves after reload and restore original values; verify festival save
- [x] Identify external service blockers: background push lacks Firebase configuration; actual email delivery and AI-generated price changes were not exercised against customer data
- [ ] Configure background phone alerts — blocked by missing Firebase configuration

## Public indexing correction
- [x] Verify live homepage headers and indexing directives: Hostinger parked-domain HTML supplies noindex; intended Lovable server does not
- [x] Move public canonicals, generated sitemap and crawler references to https://kntraders.com
- [x] Verify public indexing and private-page exclusions with regression tests (12 passed) and browser checks
- [x] Identify external domain configuration blocker: provider A record points to 2.57.91.91 instead of 185.158.133.1
- [ ] Domain owner must correct provider DNS; live canonical changes require next publish

## Previously requested showcase (not part of this correction)

- [ ] Add a professional public projects page for high-profile work
- [ ] Add secure admin controls for project pictures and text
- [ ] Add navigation and verify public/admin flows
