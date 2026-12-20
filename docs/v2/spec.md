# Portfolio v2 spec

The source of truth for the v2 revamp. Every v2 pull request links the milestone and acceptance
criteria it meets. Based on the original design doc (`.kiro-specs/v2-design.md`, April 2026).

## Concept

A scroll-driven, cinematic portfolio on a dark base, with 3D elements that respond to scroll.
Inspired by redoyanulhaque.me, where a 3D model is the visual centrepiece and animates as you scroll.

v2 is served at `/v2/` (and the older `/#/v2` link) while the current site stays at `/`.

## Scroll narrative

1. **Hero.** Headshot, name and "Software Engineer" over an interactive globe. On scroll the hero
   pins, the identity fades, the globe zooms, sweeps in an arc and settles right, and an About Me
   text fades in on the left.
2. **Globe / travel.** The globe is the focal point. It rotates slowly, rotates further with scroll,
   and can be dragged. Pins mark places Derrick has travelled or lived: subtle glowing dots with a
   label on hover. Dark oceans, muted land, matching the `#0a0a0f` base.
3. **KC-10 flyover.** Past the globe, a KC-10 tanker model flies across the screen driven by scroll,
   with a subtle contrail. Ties to Derrick's Air Force background.
4. **Intro panel.** "Built with intention" statement and tags: Front End, Back End, Cloud / Infra,
   Systems Thinking.
5. **Skills, Projects, Contact.** Carried over from v1 in the v2 style.

### Travel locations

- International: England, Scotland, Spain, Italy, Germany, United Arab Emirates, Japan, Canada,
  Wake Island (North Pacific).
- United States, visited: Indiana, Illinois, Ohio, New Jersey, Maine, West Virginia, Florida,
  Tennessee, Texas, California, Nevada, Washington, Alaska, Hawaii.
- United States, driven through: Oregon, Utah, Colorado, Wyoming, Kansas, Iowa, Missouri,
  Oklahoma, Arizona, New Mexico.

## Visual style

- Background `#0a0a0f`. Accents: blue `rgb(87, 108, 188)`, cyan `rgb(86, 208, 255)`.
- Globe: dark oceans, desaturated land, glowing pins.
- KC-10: realistic or slightly stylised, subtle metallic material.

## Stack

React 18 + Vite, React Three Fiber, `@react-three/drei`, three.js, GSAP ScrollTrigger.
Assets that the page needs (textures, models) are served from this site, not third-party CDNs.

## Milestones and acceptance criteria

| # | Milestone | Done when |
| --- | --- | --- |
| M0 | Foundation: this spec, PR CI with Playwright smoke tests, deploy workflow update, real `/v2/` path | `/v2/` loads v2, `/#/v2` still works, `/` unchanged; CI runs on every PR |
| M1 | Globe renders and looks right: self-hosted texture, loading fallback, styling, pins with hover labels, drag and scroll rotation; bring in the in-progress scroll timeline | Globe visible on live `/v2/`; hovering a pin shows its name; no console errors; CI asserts the canvas fills the hero |
| M2 | Scroll story: finish the pinned hero timeline (zoom, arc, settle right, About text) | All phases play smoothly when scrolling the hero; drag works at the top |
| M3 | KC-10 flyover with contrail and transition into the intro panel | Plane crosses the screen tied to scroll; model under about 3 MB |
| M4 | Skills, Projects (fix Source Code buttons, finish or drop Marlons Auto Shop), Contact (form sends) | All v1 content reachable in v2; a test message arrives |
| M5 | QA: mobile layout, static fallback for low-end devices and reduced motion, performance | Lighthouse mobile performance 70 or above; usable at 375 px wide |
| M6 | Cutover: v2 becomes `/`, v1 moves to `/legacy` | Derrick's explicit approval, then live checks on both |

## Workflow

1. Branch from `main`, one milestone slice per PR.
2. `npm run lint:v2`, `npm run build`, `npm run test:e2e` locally.
3. Open the PR with before and after screenshots in the description: desktop (1440×900) and
   phone (412×915), plus any new interaction states. "Before" is the live site, "after" is the
   branch's production build. Images live on the `pr-screenshots` branch under `pr-<number>/`.
   CI runs the same checks and uploads its own screenshots as an artifact.
4. Merge when green. The first 2 to 3 PRs are merged by Derrick; after that Claude may merge PRs
   that only touch v2 code, docs, tests and CI. Anything touching v1, the cutover, or secrets waits
   for Derrick.
5. A merge to `main` builds into the `build` branch, which Hostinger serves.
6. Verify live on `derricksanchez.dev/v2/` in a browser; fix forward if anything is off.

## Running locally

```sh
npm ci
npm run dev          # http://localhost:5173/ and http://localhost:5173/v2/
npm run build
npx playwright install chromium   # once
npm run test:e2e
```
