# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OpenCover.jp is a SvelteKit web application deployed on Cloudflare Workers that generates book cover images and provides book-related APIs. The project focuses on creating visual representations of books using ISBN data and custom styling.

## Development Commands

- **Development server**: `npm run dev` (runs on host with `host: true` in vite config)
- **Build**: `npm run build` (builds for Cloudflare Workers)
- **Preview**: `npm run preview`
- **Deploy**: `npm run deploy` (`vite build && wrangler deploy`; the build writes the deploy config to `.wrangler/deploy/config.json`)
- **Deploy to staging**: `pnpm deploy:staging` (sets `CLOUDFLARE_ENV=staging` at build time; `wrangler deploy --env` has no effect on the built config)

### Staging
- https://staging.opencover.jp, Worker `opencoverjp-staging` (`env.staging` in `wrangler.jsonc`), restricted with Cloudflare Access. Upstream workers are the production ones
- `isStaging` (`src/lib/staging.ts`) comes from the `ENVIRONMENT` var. Staging lists `unlisted` series, sends `X-Robots-Tag: noindex`, loads no analytics, and prefixes contact mails with `[staging]`
- `vars`, `services` and `send_email` aren't inherited: change them in both places. Secrets are set separately with `wrangler secret put <NAME> --env staging`

## Architecture

### Core Structure
- **Framework**: SvelteKit 3.x with Svelte 5.x (using modern runes API)
- **Deployment**: Cloudflare Workers via `@sveltejs/adapter-cloudflare` (9.x, reads `wrangler.jsonc`). Bindings come from `cloudflare:workers` (`env`, `waitUntil`), not `platform`; their types are declared in `src/cloudflare-workers.d.ts`
- **Styling**: Tailwind CSS 4.x with PostCSS
- **Package Manager**: pnpm with specific built dependencies config

### Key Components
- **Book Components**: `Book.svelte` wraps honbaco-ui's `Book3D` (`/book3d` export; fix the 3D drawing there) and adds cover fetching, credits and the Amazon link. `Bookshelf.svelte` lines them up; each book's `bindingSide` decides which neighbour it slides behind (`src/lib/shelfLayout.ts`). `BookSpine.svelte` (with `CoverImage.svelte`) is the flat spine in `BookCard`
- **Image Generation**: Delegated to the upstream `oc-image` worker; the OG route proxies via `src/lib/server/og.ts`
- **API Routes**: RESTful endpoints under `/api/` for book data, images, and styles

### External Services
The application integrates with three upstream Cloudflare Workers. Base URLs are
centralized in `src/lib/server/upstream.ts`, and the `/api` routes proxy to them
via `fetch`. Note: `oc-bib`/`oc-style` service bindings are also declared in
`wrangler.jsonc`, but the current code paths call the workers over HTTP rather
than through the bindings.
- **oc-image**: Cover/OG image generation, cover metadata, random ISBN
- **oc-bib**: Book bibliographic data
- **oc-style**: Book styling information

### API Structure
- `/api/bib/[isbn]`: Book bibliographic data
- `/api/og/[isbn]`: OpenGraph image generation (a shelf of spines)
- `/api/og/book/[isbn]`: OpenGraph image of one book in 3D (`src/lib/server/bookOg.ts`, drawn by oc-image's `OgImages.book`), used by a series' book page and single-book `/shelf/isbn`. May contain openBD / Google Books covers: cache for a day at most, never store. Raise `OG_CACHE_VERSION` to drop cached images
- `/api/style/isbn/[isbn]`: Book styling by ISBN (used for spine height)
- `/api/v1/image/cover/spine/[isbn]`: Book spine image generation

### Image Handling
- External images served from `image.opencover.jp`
- Cover/OG image generation is delegated to the upstream `oc-image` worker
  (this app no longer bundles satori/resvg/yoga locally)

### Security
- Content Security Policy configured in the `sveltekit()` plugin options in `vite.config.js` (`csp`, hash mode). SvelteKit 3 no longer reads `svelte.config.js`
- CORS headers for API endpoints centralized in `src/lib/server/cors.ts`
- `script-src` has the hash of an inline script in honbaco-ui's `ShelfEmbed`. If a honbaco-ui upgrade changes it, the console reports a CSP violation with the new hash
- Contact form spam protection: Cloudflare Turnstile (site key in `src/lib/turnstile.ts`, server check in `src/lib/server/turnstile.ts`; dev uses Cloudflare's test keys), a hidden honeypot field, and server-side validation. CSP allows `https://challenges.cloudflare.com` in `script-src`/`frame-src` for the widget
- Upstream credentials (Rakuten / ValueCommerce) are read from environment
  variables via `$app/env/private` (declared in `src/env.ts`); see `.env.example`
  (copy it to `.env` for local development). The contact form also reads
  `TURNSTILE_SECRET_KEY` and `CONTACT_TO_ADDRESS`

### Route Structure
- `/shelf/isbn/[isbn]`: Book shelf view
- `/goto/[service]/[isbn]`: External service redirects. `/goto/amazon/` also takes a non-book ASIN (`B0…`), used by the top page's ショップ section (items in `src/lib/shopItems.json`, images in `static/shop`)
- `/series`, `/series/[shelf]/[[pos]]`: 対応シリーズ and their bookshelves, moved from lib.honbaco.com's 目録書架 (which redirects here). Data is oc-lib's `/series` (`src/lib/server/series.ts`, list cached 5 min at the edge). `unlisted` shelves open by URL but aren't listed (except in dev and staging)
  - Series descriptions are generated by honbaco-ui's `/series` export (shared with contribute.opencover.jp; change the wording there) from oc-series/oc-publisher/oc-type, matched by shelf name (`src/lib/series/description.ts`). Shelves without a match get 「{name}を収めています。」; oc-lib's `description` isn't shown
- `/series/[shelf]/iframe`: The viewer embedded by that page; `src/hooks.server.ts` redirects direct visits and sets `frame-ancestors`. No header/footer/GTM
- `/api/series/random-isbn`: Random ISBNs for the top page demo, drawn only from the listed series (same range as the book count shown there). Internal
- `/api/series/[shelf]` (+ `/sizes`, `/pagination`), `/api/cover-info/isbn/[isbn]`: Internal to those pages, not public API
- `/contact`: Contact form (SvelteKit form action in `+page.server.ts`). Mails go to `CONTACT_TO_ADDRESS` (a verified Email Routing destination) via the `EMAIL` `send_email` binding, with Reply-To set to the sender. No auto-reply is sent

## Development Notes

### Environment Considerations
- Uses `nodejs_compat` flag for Cloudflare Workers
- Development and production CSP policies differ
- Host binding enabled for network access during development

### Key Dependencies
- `@opencoverjp/honbaco-ui` (private, GitHub Packages; needs a token with `read:packages`, see README.md). The shelf page and viewer (`/shelf` export) are shared with lib.honbaco.com, so fix them there
- Shop links and which of them are affiliate links: `src/lib/shopLinks.ts`. Pages showing them must show `AD_NOTICE`
- ISBN handling via `isbn3`
- Lucide icons via `@lucide/svelte`
- Tailwind CSS 4.x (via `@tailwindcss/vite`)

### Svelte 5 Features
- Uses modern runes API (`$props`, `$state`, `$derived`)
- Component architecture with prop destructuring
- Reactive state management with runes