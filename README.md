# Settle Wellington · Haere Mai Pōneke

A mobile-first, map-led guide helping international students, migrants, refugees, and newcomers settle into Wellington, Aotearoa New Zealand in their first 30 days.

**Developed by Md Adham Wahid, an international student — voluntarily built to help newcomers in Wellington.**

## Project Structure

- `index.html` — Clean landing page with instant search, 30-day progress tracker, 8 category tiles, trusted NZ brand logos, weekend highlights, and map preview
- `start-here.html` — Interactive First-30-Days checklist, IRD & banking (ANZ, ASB, BNZ, Kiwibank, Westpac), GP enrolment, job boards & `$23.95/hr` minimum wage info, Kiwi word helper
- `transport.html` — Snapper card, Metlink buses/trains, 25% tertiary concession, Visa/Mastercard contactless rules, 20% off-peak discount, and Motu Move 2027 updates
- `housing.html` — Active Facebook flatting groups, Trade Me rooms, Tenancy Services 4-week bond protection, scam checklist, and interactive flat-viewing checklist
- `food.html` — Halal food with verification status badges, supermarkets, Asian & Indian grocers, and dignified free/koha community meals with a live "Free Food Today" filter
- `faith.html` — Equal, alphabetical directory across mosques, Hindu mandirs, Sikh Gurudwara, VUW prayer rooms, and Wellington Council Community Finder
- `markets.html` — Weekend markets and cultural festivals
- `explore.html` — Te Papa, Mount Victoria lookout, Botanic Garden, Cable Car, Zealandia, Wētā Cave & beaches
- `outdoors.html` — Waitangi & regional parkruns, Southern/Northern/Skyline walkways, running clubs, and English Language Partners
- `map.html` — Full interactive map (`Leaflet + OpenStreetMap` with offline SVG fallback) + List View toggle
- `listing.html` — Individual verified listing detail page (`listing.html?id=...`)
- `contribute.html` — Suggest a Place, Report a Problem, Moderation Queue, NZ Privacy Act 2020 statement, and project roadmap
- `data/listings.csv` — Single source of truth spreadsheet; edit and run `python scripts/build_data.py` to regenerate `data/listings.json` and `js/listings-bundle.js`

## Run Locally

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/` in your browser.

## Free Hosting / Deployment (1-Minute Launch)

Zero build step required—upload the entire folder directly to:
1. **GitHub Pages**: Push to GitHub and enable **Settings → Pages → GitHub Actions** (workflow included in `.github/workflows/deploy-pages.yml`).
2. **Cloudflare Pages / Netlify / Vercel**: Drag and drop this folder or connect your repo with build output `.`.
