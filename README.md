# Canopy Commons

Canopy Commons is a field-planning studio for native habitat restoration. It connects a seed-bank accession catalog with user-owned habitat sites, then scores a planting community against the conditions recorded for a site.

## Project registration

- Student: Nakypbek Nurassyl
- Theme: Canopy Commons — Native Habitat Restoration Studio
- Planned functionality: browse and filter a seed accession catalog; maintain private site profiles; compose multi-species planting plans with a visible site-fit score; save favorites and review activity in a personal dashboard.

## Requirements implemented

- Nested React Router routes, shared layout, dynamic accession detail route and custom 404.
- Lazy-loaded pages with React `lazy` and `Suspense`.
- 152 seed accessions in the extended asynchronous Fake API. List and detail requests are separate.
- Search, seven filters, sorting, pagination and page size in URL query parameters. Search is debounced; unchanged query responses are briefly cached, and stale fetches are ignored.
- Full CRUD for user-owned habitat sites in Firestore.
- Custom operation: save a planting community that connects accessions to a site and records a site-fit score, genus diversity and bloom coverage.
- Firebase email/password authentication, persistent session, protected workspace pages and account-scoped saved favorites.
- Dashboard with four calculated statistics and two data breakdowns based on the seed catalog and user records.
- Responsive UI, validation, loading/error/empty feedback, app manifest, active service worker, cached shell/assets and an offline route.

## Project structure

```text
src/
  app/          route tree and shared application shell
  components/   navigation, filters, cards, notices and route guard
  context/      authentication and personalized favorites
  data/         starter seed-bank data
  hooks/        debouncing, data loading, connectivity and plan scoring
  pages/        one file per route
  services/     Firebase user data and the asynchronous catalog API
  styles/       responsive visual system
public/         PWA manifest, icon and service worker
```

## Data models and API

### Primary resource: seed accession

`{ id, scientific, common, accession, ecoregion, habitat, sunlight, moisture, soil, bloom, flowerColor, heightCm, pollinators, difficulty, collectionYear, nativeStatus, notes }`

The catalog service in `src/services/catalogApi.js` is the extended Fake API. It persists the 152 starter records in IndexedDB, returns Promises, simulates asynchronous requests, and processes list parameters in the service layer rather than filtering a fetched page in React.

`listPlants(params)` supports `q`, `habitat`, `sunlight`, `moisture`, `soil`, `flowerColor`, `difficulty`, `ecoregion`, `sort`, `order`, `page`, and `pageSize`. It returns `{ items, total, page, pageSize, totalPages }`. `getPlant(id)` is a separate detail lookup and returns `null` for an invalid ID. Query responses are cached for 20 seconds.

Catalog metadata is illustrative class-project data, including the site traits and provenance notes. It is not a sourcing directory or a substitute for regional ecological review.

### User resources: Firestore

- `users/{uid}` — display name, email and account timestamps.
- `users/{uid}/sites/{siteId}` — habitat, sunlight, moisture, soil, area and field notes. The Sites page provides create, read, update and delete actions.
- `users/{uid}/plans/{planId}` — linked site, selected accession IDs and snapshots, fit score, genus count and bloom coverage.
- `users/{uid}/private/preferences` — the user's persistent `favoriteIds` list.

All reads and writes include the authenticated user's UID in the Firestore path. `firestore.rules` restricts each profile and its nested records to that UID.

## Local setup

Requirements: Node.js 20.19 or later in the 20.x line, or Node.js 22.12 or later, and an enabled Firebase project.

1. In Firebase Console, enable Email/Password Authentication and create a Cloud Firestore database.
2. Copy `.env.example` to `.env` and fill in the Firebase Web App values. These are client configuration values, not an Admin SDK private key.
3. Deploy the included Firestore rules from the Firebase Console or Firebase CLI.
4. Install dependencies and run the app:

```bash
npm install
npm run dev
```

The public seed bank works without Firebase. Account creation and private workspace features require Firebase configuration.

## Environment variables

| Variable | Firebase Web App field |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | App ID |

Never put a Firebase Admin SDK service account key in a `VITE_` variable.

## Deployment

1. Push this folder to a GitHub repository and import that repository in Vercel.
2. Use `npm run build` as the build command and `dist` as the output directory.
3. Add all six Firebase variables from `.env.example` to the Vercel project's Production and Preview environments.
4. Add the deployed Vercel domain to Firebase Authentication's authorized domains.
5. Deploy the `firestore.rules` rules and redeploy the site. Vercel serves HTTPS and `vercel.json` rewrites nested routes to the React app.
6. Open the production URL, create an account, make a site, save a planting plan, install the app, then go offline and open the cached seed bank.

The repository and deployment URLs must be added after you create them; this local deliverable does not contain a Firebase project or hosting credentials.

## Defense walkthrough

1. Search the seed bank, apply several URL-backed filters, change sort/page size and open a dynamic accession detail page.
2. Create, edit and delete a site; show the site data stored in the authenticated user's Firestore path.
3. Compose a plan with at least two accessions, explain the site-fit score, save it and show the changed dashboard statistics and breakdowns.
4. Save a personal accession, sign out and back in, and show that the same account's favorites and plans remain available.
5. Show the service worker in DevTools, install the PWA, switch offline, open `/offline` and visit the cached seed bank.
6. Explain `src/services/catalogApi.js`, `src/services/userData.js`, `useDebounce`, `useData`, `useRestorePlanner`, the shared auth/favorites context and the protected nested routes.

## Submission fields

- Public HTTPS application URL: add after Vercel deployment.
- GitHub repository URL: add after creating/pushing the repository.
