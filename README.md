# BagRelay

Independent airport item retrieval and last-mile delivery for Ronald Reagan Washington National Airport (DCA) and Washington Dulles International Airport (IAD).

BagRelay provides free recovery guidance and a planned paid delivery service for property that has already been located and authorized for release. It is not affiliated with or endorsed by MWAA, TSA or any airline.

## Run locally

Node.js 22 or newer.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The launch preview works without external credentials: the quote calculator, lost-property finder, airport pages and guides are usable. Quote submission and payments are intentionally off.

```bash
npm run typecheck
npm test
npm run build
```

## What's included in v0.2.0

- Responsive home page, two airport landing pages, four service pages, prices and partnership pages.
- Interactive recovery office finder and delivery cost estimator. Prices are planning estimates, not guarantees.
- Twenty original, sourced guides with unique URLs, metadata, cross-links and official sources.
- Sitemap, robots rules, canonical URLs, Open Graph image and Article structured data. The production canonical fallback is the current public Vercel alias. Set SITE_URL when a custom domain is chosen; indexing remains off until launch.
- Validated quote intake API and isolated Supabase schema. No customer information is accepted by default.
- Sandbox-only Stripe Checkout for manually approved quotes, signed webhook with idempotent status transitions. No live checkout or dispatch.
- A 60-topic initial SEO roadmap in [docs/content-roadmap.md](docs/content-roadmap.md).
- Setup and launch verification in [docs/launch-checklist.md](docs/launch-checklist.md).

## Deploy as a preview

1. Import this repository into Vercel as a Next.js project.
2. Set `SITE_URL` to the exact intended canonical HTTPS origin. For a preview, keep `SITE_INDEXABLE=false`.
3. Keep `BOOKINGS_ENABLED=false` and `PAYMENTS_ENABLED=false`.
4. Deploy. Run the local build and visit the public preview before proceeding.

Use `.env.example` as the configuration reference. Never commit credentials. Mark server secrets as sensitive Vercel environment variables; do not prefix them with `NEXT_PUBLIC_`.

## v0.2 operations MVP

See [operations setup and release roadmap](docs/operations-v02.md). Apply db/002_operations.sql after bootstrap.sql in a dedicated test project. /ops and /track are gated off by default. The operator issues quote/payment codes and status updates; the public tracking page returns only non-personal milestones. Manual notification drafts do not send email.

## Optional analytics and mobile quote improvements

- The estimate link preserves airport, delivery type, approximate mileage, item count and priority. The quote page has a live single-state summary. Estimated mileage is not a confirmed or stored quote; the operator verifies distance and fees.
- Twenty guides are searchable by topic, with internal links and official sources.
- Original generated illustrative airport/delivery photography is optimized locally; it does not depict actual BagRelay customers or operations.
- To activate optional Web Analytics, enable Vercel Web Analytics on the connected project and set `NEXT_PUBLIC_ANALYTICS_ENABLED=true` for production, then redeploy. The default is off. For a plan supporting custom events, also set `NEXT_PUBLIC_CUSTOM_EVENTS_ENABLED=true`. Do not upgrade a plan without approval.
- Conversion events: `estimate_request`, `official_resource_opened`, `quote_cta_clicked`, `quote_request_accepted`. The last requires a successful API response, not just a button click. No personal values or payment codes are sent as event properties. URLs are stripped of query/fragment and sensitive payment/tracking/operations/API routes excluded.
- Verify pricing continuity, privacy, conversion events and the production canonical before enabling indexing or intake. See [Vercel's analytics setup](https://vercel.com/docs/analytics/quickstart) and [custom events](https://vercel.com/docs/analytics/custom-events).

## Secure test setup

Create a dedicated Supabase development project, review and run `db/bootstrap.sql` and then `db/002_operations.sql` from its SQL editor, then set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in local or protected test environment variables. Prefer the server-only secret key. The table and RPC explicitly revoke anonymous and authenticated access. Verify RLS and privilege grants in that project. Do not apply to unrelated databases.

Create a separate Stripe sandbox and use a restricted key with permissions for Checkout Session creation and retrieval. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` in the protected test environment. The code rejects live keys and live events. For development only, set `BOOKINGS_ENABLED=true` and then `PAYMENTS_ENABLED=true` after the database is configured. Never expose a configured staging intake to untrusted public traffic before protective controls are added.

In Stripe configure the signed webhook endpoint `/api/stripe-webhook` for:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`

A successful checkout redirect is not proof of payment. Fulfillment is manual and only after the database shows paid and the operational review is complete. The handler verifies the signature, session identity, amount, currency and payment state. Refunds and disputes require manual review in Stripe.

To test an approved quote, follow the [operations setup checklist](docs/operations-v02.md). Submit a fake quote and approve it through the restricted operator console after confirming release authorization and availability. Save the one-time payment code. Open `/pay` and use Stripe sandbox payment data. Verify the signed webhook updates the correct row. Advance the delivery milestones in sequence. Do not edit payment state or bypass the release review directly in SQL. If a Checkout Session expires, reconcile in Stripe before any payment retry.

## Production limitations

v0.2.0 is intentionally a development preview. Do not accept public payments or dispatch couriers until airport approvals, insurance, customer privacy notices, anti-spam protection, secure operations, customer communications and any applicable transportation rules have been confirmed. The test payment code rejects live Stripe keys. There is no driver platform, automatic quote approval, live payment activation, live GPS tracking, tax calculation, automated customer messaging or refund automation.

The migration and operator transitions are tested locally with PostgreSQL via PGlite. The actual Supabase Auth and Stripe sandbox webhook integration have not yet been verified end-to-end against a dedicated BagRelay project. See the launch checklist for required validation.
