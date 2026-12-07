# Save the Date · by Davina

The savethedate-israel.com site rebuilt in React, keeping the original design, text, menu and URLs. The upgrade: smoother motion and a much richer photo gallery.

## What's new compared to the original
- **3D gallery wall (WebGL, three.js):** two rows of photos glide along a curved wall on the home page and the gallery page. It moves on its own, speeds up as you scroll, pauses on hover, and opens a photo on click. Dragging is optional. All the photos sit in one texture, so the wall renders in a single draw call, and it only loads when you get near it.
- **Full albums** at `/weddings`, `/bar-bat-mitsva` and `/concept-event` (all 220 photos from the original site). Justified rows that keep each photo's proportions, photos that unveil as you scroll, "View more" loads 24 at a time, and the category tabs animate between layouts.
- **Viewer:** opens from the photo you clicked, with swipe, keyboard, zoom, slideshow and a thumbnail strip.
- **Motion:** gold dust around the hero logo, page transitions, scroll reveals, and parallax on the header images. Page length is unchanged: no scroll-jacking.
- **Blog posts included** with their original text, at the original addresses (`/things-to-know`, etc.).

## Stack
React 19 + Vite + TypeScript · GSAP (ScrollTrigger, Flip) · Lenis · three.js + @react-three/fiber (loaded only for the gallery wall) · zustand · Vercel function `api/contact.js` (or `server/index.js` with Express).

## Running it
```bash
npm install
npm run dev
npm run build
```
The contact forms send email once you set these Vercel environment variables: `SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, MAIL_FROM, MAIL_TO`.

## Photos
Original photos go in `photos-src/` (`wedding-001.jpg`, `mitzvah-…`, `concept-…`) and site images in `site-src/`. Neither folder is in git. Then run:
```bash
npm run photos
```
This creates `public/photos` (lightbox size + thumbnails), the atlas for the 3D wall, and `src/data/photos.json`.
All site text lives in `src/data/content.ts`; blog posts are in `src/data/posts.json`.
