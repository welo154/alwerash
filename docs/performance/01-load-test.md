# 01: Load test, December 2026

How many people one server can handle, what stopped it going higher, and what changed.

## Method

Vercel does not permit load testing on its Hobby plan, so nothing was sent to the live site.
The test ran a production build (`next start`, one process) on a private machine, with
Postgres 16 behind a proxy that adds 1 ms each way to stand in for the network.
Test data: 22 tracks, 148 courses, 4,440 lessons, 5,000 subscribed learners, 150,000
progress rows.

A real browser recorded every request that each page makes. The test then replayed those
recordings at fixed rates, for 6 seconds per rate. "Handled" means no errors and 95% of
pages answered in under one second.

## Results for one server

| | Before | After, 1 connection | After, 5 connections |
| --- | --- | --- | --- |
| Guest page views per second | 16 | 40 | 64 |
| Signed-in page views per second | 3 | 24 | 48 |
| Progress saves per second | not measured | 20 | 80 |
| Server requests per page view (prefetches and API included) | 26 to 49 | 3 | 3 |
| SQL statements per signed-in page view | about 94 | about 12 | about 12 |

At one page every 20 seconds per person, 16 guest pages per second is about 320 people,
and 3 signed-in pages per second is about 60.

These are figures for one server on a test machine. Vercel adds servers as traffic grows,
until the database runs out of connections. The live total was not measured. Video is
streamed by Mux and does not load this app.

## Causes and changes

1. **Link prefetching.** `next/link` prefetches every link on screen, and every page here
   renders per request, so each prefetch was a full server request. `SiteLink` waits for
   hover, focus or touch.
2. **Uncached reads.** The course page, track page and search queried the database every
   time. They are now cached for 60 seconds. The Prisma client drops the cache after any
   write to a catalog table, so admin edits still show at once. Raw SQL that writes to
   those tables must call `expirePublicCatalog()` itself. Edits made outside the app
   (scripts, the Supabase SQL editor) show within about 60 seconds.
3. **Progress on `/home` and `/profile`** ran four queries per started course. It is now one.
4. **One database connection per server.** Every request on a server waits for the same
   connection. On the Supabase transaction pooler (port 6543) the app now opens up to five.
   On the session pooler (port 5432), which allows about 15 in total, it stays at one.

## Next limits

- Point `DATABASE_URL` at port 6543 to get the last column. Keep `DIRECT_URL` on 5432.
- After that, the limit is the processor time spent rendering pages. Every page is rendered
  per request because the root layout reads the language cookie. Putting the language in
  the URL would let the CDN serve guest pages without starting a server.
