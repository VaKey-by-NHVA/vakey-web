# VaKey Web

The responsive product website for [VaKey](https://github.com/anhnhv2503/VaKey), a free, open-source Vietnamese typing tool for Windows 10 and 11.

**Website:** https://vakey-web.vercel.app  
**Desktop application and releases:** https://github.com/anhnhv2503/VaKey

This repository contains the website, not the desktop input engine. The editable language preview uses the visitor's existing keyboard.

## Features

- Responsive landing page with direct Windows download links and setup instructions.
- Cream surfaces, SVG illustrations, and typography based on [DESIGN.md](./DESIGN.md).
- GSAP entrance and scroll animations with reduced-motion support.
- Prerendered React pages that provide meaningful content without JavaScript.
- About, Contact, and Privacy pages.
- HTML/Markdown content negotiation, useful 404 responses, and machine-readable discovery files.
- SoftwareApplication and Person JSON-LD, canonical URLs, and Open Graph metadata.

## Run locally

Use a current Node.js LTS release supported by Vite and npm.

```sh
npm ci
npm run dev
```

Vite prints the development URL. For production behavior, including Markdown negotiation:

```sh
npm run build
npm run preview:agents
```

The production preview runs at http://127.0.0.1:4173. The ordinary `npm run preview` command serves Vite's static output and does not emulate the Vercel response handler.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Bundle the app and generate HTML, Markdown, metadata, and discovery files |
| `npm run lint` | Run ESLint |
| `npm test` | Build and run content, routing, and HTTP integration tests |
| `npm run test:browser` | Run Playwright browser regression tests against the built site |
| `npm run preview:agents` | Serve the built site with production response behavior |
| `npm run verify:endpoints` | Check local endpoint status, headers, and bodies |

For browser tests, build first and leave port 4173 free. The test configuration starts its own server.

```sh
npm run build
npx playwright install chromium
npm run test:browser
```

To use an installed Microsoft Edge browser in PowerShell:

```powershell
$env:PLAYWRIGHT_CHANNEL = 'msedge'
npm run test:browser
```

## How the site is built

Vite bundles the client. The build script renders the same React components into complete HTML, converts the main content to Markdown, and generates metadata and discovery resources. React hydrates that HTML in the browser, preserving the preview controls and animations.

| File | Responsibility |
| --- | --- |
| [src/App.jsx](./src/App.jsx) | Homepage layout and interactive preview |
| [src/InformationPage.jsx](./src/InformationPage.jsx) | About, Contact, and Privacy layouts |
| [src/siteContent.js](./src/siteContent.js) | Canonical origin, product identity, download URL, and trust-page content |
| [src/usePageMotion.js](./src/usePageMotion.js) | Scoped GSAP animations and cleanup |
| [scripts/build-site.mjs](./scripts/build-site.mjs) | Prerendering, Markdown conversion, schema, sitemap, and social image |
| [server/respond.mjs](./server/respond.mjs) | Accept negotiation and HTTP response semantics |
| [api/site.js](./api/site.js) | Vercel function adapter |
| [vercel.json](./vercel.json) | Deployment and routing configuration |
| [tests/](./tests/) | HTTP/content and browser regression tests |

Generated output lives in `dist/` and `server/generated.json`; both are ignored by Git and recreated during the build.

## Public endpoints

| Endpoint | Content |
| --- | --- |
| `/` | Product overview, features, setup, and downloads |
| `/about` | Product background and author |
| `/contact` | GitHub support channel and reporting guidance |
| `/privacy` | Website preview, external services, and desktop privacy information |
| `/index.md`, `/about.md`, `/contact.md`, `/privacy.md` | Explicit Markdown representations |
| `/llms.txt` | Agent guidance, use cases, limitations, and reference links |
| `/sitemap.xml` | Indexable page URLs and content modification dates |
| `/robots.txt` | Crawler access and sitemap location |
| `/og-image.png` | 1200 × 630 social preview image |

Page requests with `Accept: text/markdown` return Markdown. HTML remains the default for browsers and wildcard requests. The handler honors quality weights and exclusions, prefers explicit Markdown on an equal preference, and sends `Vary: Accept`. Unsupported representations receive HTTP 406. Unknown paths retain HTTP 404 and provide recovery links in the requested format.

## Deploy to Vercel

Deploy this repository through the Vercel project connected to GitHub. The configuration uses `npm run build`, serves static assets from `dist/`, and bundles `server/generated.json` with the response function. Page routes run before filesystem routing so static HTML cannot bypass negotiation.

Deploying only `dist/` to a static host preserves readable pages but does not provide content negotiation or the custom HTTP error behavior. Those require equivalent server routing.

After deployment, verify the public site:

```sh
npm run verify:endpoints -- https://vakey-web.vercel.app
curl -sS -L -i -H "Accept: text/markdown" https://vakey-web.vercel.app/
curl -sS -L -i -H "Accept: text/html" https://vakey-web.vercel.app/
curl -sS -L -i -H "Accept: text/markdown" https://vakey-web.vercel.app/a-page-that-does-not-exist
```

Check final status, content type, `Vary: Accept`, and response body. A successful build or correct status alone does not establish a public audit score.

## Maintaining content

- Update the download URL in [siteContent.js](./src/siteContent.js) and the corresponding version and file-size labels in [App.jsx](./src/App.jsx) when promoting a release. Update structured release fields in [build-site.mjs](./scripts/build-site.mjs) as well.
- Keep the canonical origin aligned with the public domain. Change `site.updated` when page content changes, rather than on every deployment.
- Validate feature and privacy claims against the upstream repository and actual hosting configuration.
- Inter and DM Sans load from Google Fonts. DM Sans substitutes for the unavailable Family font; using Family requires supplying a licensed font file.
- Animation guidance follows the official [GreenSock skills](https://github.com/greensock/gsap-skills). Motion is finite, scoped to React components, and reverted when reduced motion is enabled.

## Identity and discoverability

The structured data identifies VaKey as software and names its verified individual author. Add Organization data only when a real public organization name, support email or phone, and postal address are available. Do not substitute invented business details.

Search ranking also requires indexing and credible links. Verify the domain in your search console, submit the sitemap, and rerun the agent-readiness audit after deployment. Review the privacy page whenever analytics, hosting behavior, or external services change.
