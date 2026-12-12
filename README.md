# Novatech Synergy

Novatech Synergy portfolio site with a public project gallery and owner-only project management.

## Structure

- `client/`: React/Vite frontend, public assets, and frontend package scripts
- `firestore.rules`: public project reads and owner-only Firebase project writes
- `docs/`: API, database design, and deployment documentation

## Run Locally

Owner-only project management uses Firebase Authentication and Cloud Firestore. The portfolio can still render its built-in content before Firebase is configured; custom project links and owner sign-in require the Firebase setup below.

1. Create a Firebase project, enable **Authentication → Email/Password**, create and verify your owner user, and enable **Cloud Firestore**.
2. Register a Firebase web app and copy its `apiKey`, `authDomain`, `projectId`, and `appId` into `client/.env.local` (use `client/.env.example` as the template). Set `VITE_OWNER_EMAIL` to the same lowercase email.
3. In Firestore, create `admins/{owner-email}` with the boolean field `isAdmin: true`. Publish `firestore.rules` in the Firebase Console under **Firestore Database → Rules**.
4. To enable the portfolio Q&A assistant, enable **Firebase AI Logic** in the Firebase Console and configure App Check. Add the reCAPTCHA v3 site key as `VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY`. For local development only, set `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN=true`, register the generated browser debug token in App Check, and never deploy that debug setting.
5. Install dependencies and start the frontend from the `client` folder:

```powershell
Set-Location .\client
npm install
npm run dev
```

Deploy a production build with `npm run build`; set the same `VITE_FIREBASE_*` values in the hosting provider's frontend environment. Never publish permissive Firestore rules or put service-account credentials in the browser.

Public visitors can view project links, but only the configured Firebase owner can add or remove them. See [docs/API.md](docs/API.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for data access and hosting guidance.
