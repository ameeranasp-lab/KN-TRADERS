# Website release and remaining owner setup

## Implemented

- Redesigned the public scrap overview using existing font sizing, blue accents, gradients, cards and button styles. Kept the latest nationwide scrap-dealer copy, material guide links and explicit transport/service terms.
- Removed simulated contact success. Prepared real email submission to the owner-confirmed inbox, kntraders1975@gmail.com. The form retains entered text on failure and reports provider acceptance only after the backend confirms it. Provider acceptance is not guaranteed inbox delivery.
- Email delivery is disabled until configured; the contact page provides direct call, WhatsApp and mailto links. Updated the previously inconsistent contact email.
- Deferred the chat Markdown renderer until needed. Production main JS decreased from 787.86 kB (244.04 kB gzip) to 667.96 kB (206.74 kB gzip). The approximately 120 kB Markdown chunk is now separate. This is a bundle measurement, not a deployed Core Web Vitals result.

## Enable email

1. Verify a domain you control in Resend and configure its required DNS records. Do not claim ownership of kntraders.in or kntraders.com without verification.
2. Create a Cloudflare Turnstile widget restricted to the website hostname.
3. Add backend secrets RESEND_API_KEY, CONTACT_FROM_EMAIL (sender on the verified domain), TURNSTILE_SECRET_KEY, and CONTACT_ALLOWED_ORIGIN (exact site origin).
4. Deploy the contact-enquiry function with verify_jwt=false as configured. Public visitors are validated by Turnstile, including hostname and action checks. API secrets stay on the server. The recipient is fixed in the function; visitor input cannot redirect email.
5. Set frontend VITE_TURNSTILE_SITE_KEY and VITE_CONTACT_EMAIL_ENABLED=true, rebuild and test delivery from a preview using its correctly configured origin/Turnstile hostname. Confirm actual arrival at Gmail before publishing the enabled form. Check failure recovery and mobile verification. Messages are plain text, bounded in length, and retries use an idempotency key.

No real email was sent and no provider credentials were created during this change. Tests mock both providers.

## Domain, credibility and search work

- Owner must select and purchase/confirm control of a domain. After connecting it to hosting, update SITE_URL, robots, sitemap, redirect rules, Google Search Console, API origins, authentication redirects and Turnstile settings together; verify HTTPS and old-URL redirects. No domain was purchased or changed here.
- Confirm opening hours and the complete public business address. Current pages disagree about opening hours; this change does not invent the correct value.
- Supply real project/site photographs with permission to publish and genuine customer reviews with their source/permission. Do not fabricate either.
- Search Console access or exports are needed to choose the next material pages based on actual query impressions, clicks and indexing. Existing nationwide metadata and service schema from PR #4 are preserved.
- Measure mobile loading on the published site before making a speed-score claim. The remaining main bundle is still substantial; further work should follow a performance trace.

## Verification

Production build, application TypeScript and generated HTML checks passed. 33 automated tests passed across the full existing suite and targeted contact UI tests, including provider rejection, failed verification, disabled configuration, retained form input and confirmed acceptance. Homepage/contact browser checks passed at 390px and 1440px; the redesigned heading inherits the existing font family, with no horizontal overflow or browser exceptions. External services were mocked. No production email or deployment was performed.
