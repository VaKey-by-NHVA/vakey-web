# VaKey landing page

Responsive React + Vite introduction and download page for [VaKey](https://github.com/anhnhv2503/VaKey), following [DESIGN.md](./DESIGN.md).

## Development

```sh
npm install
npm run dev
```

## Validation and production

```sh
npm run lint
npm run build
npm run preview
```

Build output is in `dist/` and can be deployed to any static host.

## Content and design

- Download buttons link directly to the verified VaKey 2.0.0 Windows x64 portable ZIP. Update the `download` constant, version labels, and file size in `src/App.jsx` when promoting a release.
- Feature descriptions and setup instructions are based on the upstream README.
- The interactive language preview switches example text and accepts ordinary keyboard input. It does not implement the VaKey input engine.
- Illustrations are inline SVG/CSS. Inter and DM Sans load from Google Fonts. The proprietary Family font was not supplied, so DM Sans is the display fallback; provide a licensed Family font and an `@font-face` definition to use it.
- Mobile navigation, keyboard focus styles, a skip link, and reduced-motion preferences are supported.

## Animation

GSAP and `@gsap/react` power the hero entrance, character bounce, scroll reveals, and language-preview transition in [usePageMotion.js](./src/usePageMotion.js). Implementation follows the official [GreenSock skills](https://github.com/greensock/gsap-skills), using scoped `useGSAP` hooks, timelines, ScrollTrigger, and automatic cleanup under React Strict Mode.

Motion is finite and uses transforms and opacity. `gsap.matchMedia()` disables and reverts animations when the visitor enables reduced motion, including preference changes while the page is open. Keyboard focus completes section reveals immediately. There is no scroll hijacking or pinning.
