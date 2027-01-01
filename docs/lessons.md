# Lessons

Rules drawn from real errors in the logs of earlier Workers. This is a copy of
the active rows in the `lessons` table of the D1 database `lessons-learnt`.
Don't edit a rule here: change it there, then copy it.

As of: 2027-01-01T10:26:29Z (the newest `updated_at` copied)

## guard-decoded-paths (routing)

**Never decode part of a web address without catching the error.**

- **How:** Wrap the call once, in a small helper or in the router, and answer
  404 when it fails.
- **Check:** Request a path with a broken parameter, such as `/items/%8A` or
  `/items/%E0%A4%A`, on every route that takes one. Expect 404.
- **In this repo:** `idParam` in `src/app.ts` only accepts digits; anything
  else is a 404.

## bad-input-is-a-4xx (input)

**Answer missing or invalid input with a 4xx, never a 500.**

- **How:** Check the required parameters first and return 400 with a short
  reason. Keep the 500 for what you did not expect.
- **Check:** Call every public endpoint, sign-in ones included, with no
  parameters. Expect a 4xx and no error in the log.
- **In this repo:** `parseListQuery` in `src/catalog.ts` ignores values it
  doesn't know, and `/mcp` answers 400 to a bad message.

## log-the-error-message (logging)

**Log an error's message yourself; do not just pass the error to
console.error.**

- **How:** Write ``console.error(`label: ${err.message}`, err)``, or log an
  object with message and stack fields.
- **Check:** Cause a known error, then find its reason in Workers Logs.
- **In this repo:** errors are logged as text with `String(error)`, which has
  the message.

## logging-from-day-one (logging)

**Turn on Workers Logs in every new Worker, in its config file.**

- **How:** Add `[observability.logs]` with `enabled = true` to `wrangler.toml`,
  and the same under `[previews]` where the project uses Previews.
- **Check:** After the first deploy, make one request and find it under the
  Worker's Observability tab.
- **In this repo:** on in `wrangler.toml`, for both.

## jobs-safe-to-rerun (jobs)

**Make scheduled jobs safe to run again after stopping halfway.**

- **How:** Have the job look for work still to be done, rather than assume the
  last run finished. Make each write harmless when repeated.
- **Check:** Make the database call fail once in a test, run the job again, and
  check that nothing is lost or done twice.
- **In this repo:** nothing to do; there are no scheduled jobs.

## filters-closed-to-crawlers (crawlers)

**Give every public site a robots.txt that closes its filter, sort and search
addresses, and give each set of filters one address.**

- **How:** Add robots.txt with a Disallow for addresses that have a query string
  on the filtered pages. Build filter links with the parameters sorted, so that
  the order of clicking makes no difference.
- **Check:** Request `/robots.txt` and expect 200 with the rule in it. Choose two
  filters in both orders and expect the same address.
- **In this repo:** `queryParams` in `src/catalog.ts` always gives the
  parameters in one order. There is no robots.txt yet.
