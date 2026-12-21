# VortixQ – AI SaaS landing page

A static landing page built from the VortixQ Figma template, with subtle
scroll and entrance animations.

**Live:** https://vortixq.vercel.app

## Files

- `index.html` – page markup (plus small scripts for the testimonial carousel and billing toggle)
- `styles.css` – layout and design tokens taken from the Figma styles
- `layout.js` – responsive scaling of fixed-size artwork + mobile menu
- `motion.css` / `motion.js` – GSAP + ScrollTrigger animation layer (GSAP bundled in `vendor/gsap/`); switched off for visitors who prefer reduced motion
- `assets/` – images and icons exported from Figma

## Run locally

No build step. Serve the folder with any static server, for example:

```bash
npx serve .
```

(Opening `index.html` directly from disk works too, but browsers block the CSS image masks over `file://`.)

## Deploy

```bash
vercel --prod
```
