# Launch checklist

## A. Validate operations first

- Contact DCA Lost & Found (703-417-0110) and confirm commercial designated-person pickup requirements, ID, hours, property release form and allowed items.
- Contact IAD Lost & Found (703-572-8479) and verify commercial third-party pickup and release procedures directly. Do not assume DCA's process applies.
- Contact MWAA commercial operations about landside paid courier activity, parking and any permissions or permits. Do not enter restricted locations or collect unattended luggage.
- Ask major airline baggage service offices how approved third-party pickup works and what delivery is already provided at no charge.
- Verify the applicable Virginia property carrier and insurance rules, local business licensing, interstate and commercial-zone requirements with relevant authorities.
- Obtain appropriate commercial auto/delivery use, cargo and general liability coverage; define restricted items, limits, proof of delivery, incident procedures and claims.
- Confirm business name, trademark and domain. Do not imply official airport affiliation.
- Compare competitor quotes for 5 realistic airport/route combinations. Measure all driven miles, parking, tolls, time, vehicle overhead and owner labor.
- Interview hotel concierges, ground handlers and travelers to confirm demand. Review rates after 10 real authorized trips.

Official starting points:
- https://www.flyreagan.com/customer-service/dca-lost-and-found
- https://www.flydulles.com/customer-service/iad-lost-and-found
- https://www.mwaa.com/about-authority/airports-authority-main-contacts
- https://www.tsa.gov/form/lost-and-found
- https://www.transportation.gov/lost-delayed-or-damaged-baggage
- https://law.lis.virginia.gov/vacode/title46.2/chapter21/section46.2-2101/
- https://law.lis.virginia.gov/vacode/title46.2/chapter21/section46.2-2143.1/
- https://www.fmcsa.dot.gov/faq/what-operating-authority-mc-number-and-who-needs-it

## B. Verify technical setup in an isolated test environment

- Run npm ci, npm run typecheck, npm test, npm run build.
- Use Vercel preview protection for any connected staging services.
- Verify database table and RPC permissions as anon/authenticated (both denied), server role only.
- Verify Supabase schema and server-only key. Test using fictional users only.
- Confirm default-disabled endpoints return 503. Enable intake only in protected staging, then verify validation, throttling, storage and failure behavior. Add stronger network-level rate limiting and bot mitigation before public release.
- Confirm consent and retention/deletion procedures, business privacy contact, full privacy notice and service terms.
- Test Stripe in an isolated sandbox: valid and invalid approved codes, expired code, duplicate clicks, tampered event, paid event, asynchronous failure/success, replayed event and missing database connection.
- Confirm correct event signature, stored checkout session, amount, currency and paid status. Verify customer cannot choose or modify approved price.
- Add production-ready refund/cancellation/dispute handling and manual dispatch operations. Do not enable real payments from v0.1; it deliberately blocks live keys.
- Establish customer support process and contact channel, approval/notification workflow and secure release-document handling.
- Perform full mobile/desktop accessibility and browser interaction tests on deployed preview.

## C. SEO launch

- Verify actual keyword estimates in Google Keyword Planner with both US national and Washington metro targeting.
- Set the exact canonical HTTPS SITE_URL. Deploy with SITE_INDEXABLE=true only after public content is ready.
- Check unique titles, canonical URLs, robots, sitemap, Open Graph and article structure on the deployed domain. Do not submit staging or payment URLs.
- Set up Search Console, Bing Webmaster Tools, privacy-respecting analytics and conversion events for finder use, estimates and accepted quote requests.
- Create one eligible service-area business profile with correct service territory (no fake office locations).
- Review airport guides monthly; maintain dates and official source links. Merge overlapping articles rather than generating doorway pages.
- Publish original articles on the main site first. Use Medium and LinkedIn for genuinely distinct summaries, data analysis and referral links.
- Only publish testimonials or case studies based on real delivery experience and permission.
