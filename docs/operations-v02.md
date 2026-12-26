# BagRelay v0.2 operations MVP
## What ships
- Operator console at /ops, with server-verified Supabase Auth sessions, explicit administrator UUID allowlist, no signup page, no public data access.
- Paginated requests, airport/payment-state filters, final approved fee, verified release and availability, one-time payment code, and manual notification draft.
- Paid orders move through collected, in transit, delivered. All operator transitions are atomic and audited. Payment can only be confirmed by the signed Stripe sandbox webhook.
- Customer tracking at /track, using a separate high-entropy code. No PII, account registration, query-string secrets, analytics on tracking/admin, or GPS estimates.
- Recovery: operator can rotate a tracking credential after verifying the customer's identity. The old code becomes invalid. Payment code recovery/expired or failed sessions require reconciliation; no automatic re-charge or refund.
## Setup checklist
1. Create a dedicated BagRelay Supabase **development** project. Do not reuse any other project's database.
2. Run db/bootstrap.sql followed by db/002_operations.sql in that project. Review the new tables/RPCs and security advisor. New quote API calls submit_quote_v2; if the migration is missing, intake fails closed.
3. Disable public Auth signup. Create a single operator with a unique strong password and verified email in Supabase Auth; copy their user UUID. Use a restricted test account; add MFA and enforced operator protection before production.
4. Set server-side SUPABASE_URL, SUPABASE_SECRET_KEY, SUPABASE_PUBLISHABLE_KEY and OPS_ADMIN_USER_ID. Never expose the secret key. Keep values out of Git.
5. In an isolated development environment set OPS_ENABLED=true, TRACKING_ENABLED=true, BOOKINGS_ENABLED=true. Use fake data only. Configure exact SITE_URL; keep SITE_INDEXABLE=false. For Vercel preview ensure the browser origin matches the request URL. Never broadly relax origin checks.
6. Create a quote using fake contact data, save its private tracking credential, then log into /ops. Verify wrong credentials and unauthorized account cannot view or modify data. Approve after recording authorization/availability, save the one-time payment code and copy the notification draft. It is not emailed automatically.
7. Verify Stripe sandbox secret and webhook (checkout.session.completed and async payment success/failure); set PAYMENTS_ENABLED=true in test only. Complete a sandbox checkout, check webhook signature/session/amount, confirm status goes paid, then progress milestones. No live charge is supported in v0.2.
8. Track with the original code and verify only status/timestamps. Rotate the code, verify old code fails; check expiry and audit trail. Confirm no tracking/admin URLs or customer data enter analytics.
9. Keep public real-customer intake disabled until airport/airline pickup authorization, operating model, commercial hosting terms, insurance, retention/deletion procedure, privacy contact, legal review, abuse controls, MFA, secrets, backup/restore, accessibility and end-to-end tests are complete.
## Known limits
No notifications provider, receipt email, public signup, driver app, signatures/photos, live GPS, automated refunds, payment reissue, or accounting integration. Operator console must not be used with actual passengers on a non-commercial hosting plan. The default disabled state exposes no orders. Do not use the manual quote-code script to bypass release checks. Tracking expires after 90 days; payment code expires after 48 hours. Keep one-time codes private. Before replacing a tracking code, verify identity through approved independent procedures.
## Next releases
- v0.3: dedicated development database + sandbox end-to-end verification, operator MFA, release checklist, verified email provider, transactional notifications and retry receipts, quote expiration/reconciliation/refunds workflow and safe proof-of-delivery metadata.
- v0.4: unique domain, commercial hosting, indexing + Search Console, first 15 high-intent incremental articles from content roadmap, source refresh, FAQ/internal links, verified hotel/airline partnership onboarding. Gate public booking independently from public indexing.
- v0.5: driver assignments, mobile pickup/dropoff checklist, optional restricted proof images with retention policy, mileage/parking/tolls/shipping ledger, delivery profitability and response-time metrics.
- v1.0: limited real DCA/IAD pilot after operations, commercial, privacy and insurance prerequisites. Review conversion and unit economics before scaling.
