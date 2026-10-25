# KN TRADERS booking workmail

## Activation required

This code is not evidence that sending is enabled. Obtain the owner's exact existing work mailbox and inbox provider first. The examples in tests are fixtures, not real recipients. No test emails were sent during implementation.

The existing site uses Resend for transactional sending. The inbox can remain at its current provider. Verify kntraders.com for sending in Resend and add the exact sending-authentication DNS records it supplies. Preserve existing inbox MX records and website A records. Do not enable Resend receiving on the root domain or replace inbox MX records. Review existing SPF/DKIM/DMARC configuration before editing DNS; do not create multiple SPF records for the same hostname.

Set these backend secrets (never in frontend VITE variables or Git):

- BOOKING_WORK_EMAIL: the owner's confirmed mailbox at kntraders.com.
- RESEND_API_KEY: an API key permitted to send for the verified domain.

Deploy send-booking-notification, send-customer-notification and update-booking-status with their shared workmail.ts module. Keep the existing service-role-only booking notification authorization and database trigger. Verify that the deployed notify_new_booking trigger actually invokes the function using the correct service-role authorization; source-code presence does not verify live configuration.

## Behavior

- New booking: separate team alert and customer receipt. Customer receipt is sent only when the saved booking has a valid email address; the current booking form permits no email. No recipient is invented for phone-only bookings.
- Team alert: sent to the work inbox, with Reply-To set to the customer's valid email when available. Internal action links remain exclusively in the team message.
- Customer receipt: sent from KN TRADERS at the configured work address; replies go to that same work inbox. It describes a received enquiry, not confirmed collection.
- Accepted/declined: existing customer status notifications use the company sender, company logo and work-inbox Reply-To.
- Provider rejections return errors. A successful provider API call means accepted for delivery, not delivered to the inbox.
- The token-action confirmation page no longer claims a customer was emailed when submission fails.

## Verify before relying on this operationally

After the owner supplies the mailbox and authorizes a controlled live test, submit one real test booking with a controlled customer address. Check the customer receipt, work-inbox alert, both Reply-To directions, logo rendering and spam folder. Test accepted and declined flows on separate test requests. Inspect provider delivery events and function logs. Check that phone-only bookings are still recorded and send the team alert.

No persistent retry queue, bounce webhook, delivery dashboard or deduplication ledger is added here. A failed notification must be investigated in logs and handled by the team; do not blindly replay successful sends because that can duplicate mail. Bookings remain stored even if a notification fails.

Contact-form delivery and authentication emails use separate configurations. For contact enquiries, configure the previously prepared sender/recipient, Turnstile and frontend activation settings after checking the current contact function. Authentication sender customization belongs in the auth provider's SMTP settings. Neither is activated by this booking-only change.

Marketing, rate-alert subscriptions and bulk campaigns require a separate opt-in and unsubscribe workflow. They are not sent by this change.
