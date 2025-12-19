# School Web Portal — Static Demo

This repository contains a small static scaffold for a school web portal with a modern SaaS-like UI.

What I added:
- `index.html` — landing page with hero, features, portals, and a Netlify form.
- `style.css` — single global stylesheet with CSS variables, grid/flex layouts, glassmorphism, and responsive breakpoints.
- `assets/js/main.js` — client-side JS for form submission and sign-in placeholder.
- `assets/bg.svg` — decorative background.
- `functions/create-request.js` and `functions/get-tickets.js` — Netlify serverless functions (demo).
- `netlify.toml` — Netlify config for functions.

Local testing (recommended):

1. Install Netlify CLI: `npm install -g netlify-cli`
2. Run dev server: `netlify dev`

The `create-request` function is reachable at `/.netlify/functions/create-request` during local dev or after deploy.
