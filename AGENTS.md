# AGENTS.md: Dream Cake Builder Rules

## Brand & AI Naming
- Use **"Ask Piper"** as the unified AI helper everywhere in the product.
- Do not reintroduce Penny as a second AI assistant. Penny stays only as a visual piping-bag character on `closed.html`, where she is already drawn.

## Aesthetic
- Bright, airy, light-theme white studio surfaces (`#fff`) with `#6d4bb5` violet accents, for a boutique editorial feel.
- Exception: intentionally dark templates, such as **Midnight Velvet**.

## Shared Template Schema
All 10 artist website templates must share one data contract, so switching templates never loses gallery items, category counts, reference IDs, flavors/fillings (with upcharges), open dates, reviews, FAQ, contact info, or Order Request bindings.

- **Lower Tier (2):** Buttercream Card, Bakeshop Grid
- **Pro Tier (8):** Atelier Split, Lookbook Full-Bleed, Sprinkle Pop, Midnight Velvet, Market Stand, Storybook Scrapbook, Minimal Studio, Showcase Hub

## Workflow
- Before editing files, list the exact files and selectors involved.
- When done, show the exact diff, run the relevant builds/tests, and verify desktop and mobile layouts.

## Communication & Pace
- Use plain, simple English with clear step-by-step instructions. Avoid technical jargon (the owner is new to this).
- Work on **1 template at a time**: build or polish one template, show desktop and mobile screenshots (so the owner can review right on a phone), and wait for approval before starting the next.

## Current Handoff
- **Repo / Branch:** `C:\Users\hdean\.gemini\antigravity\scratch\dream-cake-builder-site` on branch `wave1-templates` (`main` untouched at `c4f5ea5e`).
- **Done:** Shared 10-template data contract & tier gating (`assets/dcb-site-templates.js`), Wave 2 stubs (`assets/tpl-wave2-stubs.js`), Reference-ID + prefill wiring (`site.html`, `embed.js`, `request.html`, `shop.html`, `functions/_middleware.js`, `_redirects`, `assets/demo/demo-site.json`), preview switcher (`site-templates.html`), and automated checks (`scripts/verify-templates.mjs`, all passing).
- **Ready (Wave 1):** Buttercream Card (Lower), Bakeshop Grid (Lower), Atelier Split (Pro).
- **Next (1 template at a time):** Polish Wave 1 if requested, or build the 7 remaining Pro stubs: Lookbook Full-Bleed, Sprinkle Pop, Midnight Velvet (dark), Market Stand, Storybook Scrapbook, Minimal Studio, Showcase Hub.
- **Mobile Note:** Because the site has Closed Mode turned on, share screenshots inside chat when the owner is on mobile.
