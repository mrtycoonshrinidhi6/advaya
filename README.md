# Advaya Fashion

This repository is a Next.js storefront for "Advaya Fashion" — a small ecommerce front-end using Tailwind CSS and Framer Motion for animations. It includes client-side cart state, a product grid, product details, and an admin area (the admin UI is currently disabled in `app/page.js`).

This README explains how to build and run the app locally, how to create a production build, and how to re-enable the admin UI if needed.

---

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm (or yarn/pnpm) — instructions below use npm
- Windows PowerShell (the project was developed on Windows and example commands use PowerShell syntax)

---

## Install dependencies

Open PowerShell at the project root (`d:\advaya fashion\advaya`) and run:

```powershell
npm install
```

This will install the packages listed in `package.json`.

---

## Environment

Create an optional `.env.local` in the project root for environment variables. Example variables you might add:

```
# Example env values (optional)
NEXT_PUBLIC_API_BASE=http://localhost:3000/api
# Optional flag you can use in your code to gate admin UI (not currently wired in):
# ADMIN_ENABLED=false
```

Note: The project currently expects product data from the local API endpoints under `/api` (for example `/api/products`). If these endpoints are not present, provide mock data or implement an API route.

---

## Development server

Start the dev server (Next.js):

```powershell
npm run dev
```

By default Next runs on http://localhost:3000 — open that in your browser.

---

## Build for production

Create an optimized production build:

```powershell
npm run build
```

Start the production server locally:

```powershell
npm start
```

If your `package.json` uses a different `start` script (for example `next start --port 3000`), follow that script.

---

## Lint & tests

If the repo provides lint or test scripts in `package.json`, run them like:

```powershell
npm run lint
npm test
```

(If these scripts are not present, the commands will fail — check `package.json`.)

---

## Admin UI (currently disabled)

The admin UI previously lived in the `renderAdmin` function inside `app/page.js`. During a recent change the admin page was intentionally disabled and the function replaced with a stub returning `null`, and the invocation in the main render was commented out.

If you want to re-enable the admin UI:

1. Open `app/page.js`.
2. Search for the comment: `// Render Admin Panel (disabled)` or `renderAdmin`.
3. Replace the stubbed `renderAdmin` with the original admin UI code (if you have it in history). If you use Git, the easiest option is to revert the change or checkout the previous version of `app/page.js` and copy the original `renderAdmin` implementation.
4. Re-enable the invocation in the main render by restoring the line (remove the comment):

```jsx
{currentPage === 'admin' && renderAdmin()}
```

5. Restart the dev server.

Security note: The admin routes under `/api/admin/*` expect an authorization token stored as `adminToken` in `localStorage` in the current client code. Ensure you secure these routes before exposing the admin UI publicly.

---

## Data and APIs

- Products are fetched from `/api/products` (see `fetchProducts` in `app/page.js`). The UI normalizes incoming rows to objects with fields like `{ id, name, price, images, category, sizes, description, stock, discountPercent }`.
- Admin endpoints are under `/api/admin/*` and include CSV upload and CRUD operations for products. These endpoints may expect a Bearer token in the `Authorization` header.

If you don't have a backend ready, you can mock `/api/products` using Next.js API routes or by stubbing the fetch in the client during development.

---

## Troubleshooting

- If you see syntax or JSX errors, run `npm run build` locally to see compile errors; the output usually contains the file name and line numbers.
- Remove `.next` and restart if build artifacts cause odd behavior:

```powershell
Remove-Item -Recurse -Force .next
npm run dev
```

- If images are missing, check that `product.images` are valid URLs; the code falls back to an empty string where necessary.

---

## Notes & Next steps

- Consider adding a feature flag (e.g. `ADMIN_ENABLED` in environment) to toggle admin UI safely.
- Add unit tests for core utilities in `lib/` and small component tests for critical UI paths.
- Add CI steps to run `npm run build` and `npm run lint` on push.

---

If you want, I can also:

- Add a simple `env.example` file with suggested variables.
- Re-enable the admin UI behind an environment flag and add instructions to set it.
- Add a short troubleshooting section that includes common errors gathered from local builds.

---

Last edited: October 28, 2025

# Advaya Fashion — Google Sheets Product Source

This repository includes an optional integration to use Google Sheets as a live data source for products. When configured, products are fetched from your public Google Sheet and the site uses ISR so updates appear automatically.

## Setup

1. Copy `.env.local.example` to `.env.local` and fill the values:

```
GOOGLE_SHEET_ID=your_sheet_id
GOOGLE_API_KEY=your_api_key
REVALIDATE_SECRET=a_random_string_for_webhook
```

2. Enable APIs in Google Cloud Console and create an API key:
   - Enable `Google Sheets API` and `Google Drive API`
   - Create an API key and paste it into `.env.local`

3. Share your Google Sheet as `Anyone with the link -> Viewer`.
   - Create a sheet with a tab named `Products` and columns (first row):
     `product_id,name,price,category,image_url`

4. (Optional) Instant updates via Apps Script
   - In Google Sheets: Extensions → Apps Script
   - Add this snippet (replace with your site URL and secret):

```javascript
function onEdit(e) {
  const url = 'https://your-site.com/api/revalidate'
  const secret = 'YOUR_REVALIDATE_SECRET'
  UrlFetchApp.fetch(url, {
    method: 'post',
    headers: { 'x-revalidate-secret': secret }
  })
}
```

## Endpoints

- GET /api/products — returns a simplified list of products from the sheet (cached via ISR for 60s)
- GET /api/products/[id] — returns a single product object by id
- POST /api/revalidate — trigger on-demand revalidation (requires `REVALIDATE_SECRET` as header `x-revalidate-secret` or `?secret=`)

## Tests

There's a small script to validate the sheet-to-product mapping logic:

```
npm run test:simple
```

This runs `tests/sheetMapper.test.mjs` which checks the mapping function.

## Notes

- For production, configure environment variables in your host (Vercel, Netlify, etc.).
- If you prefer not to use Google Sheets, the app falls back to the existing mock DB or MongoDB when configured.
