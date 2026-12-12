# Deployment Guide

## Firebase setup

1. Create a Firebase project and register a web app.
2. Enable Email/Password under Firebase Authentication, create the owner account, and verify its email.
3. Create the Cloud Firestore `(default)` database.
4. Create `admins/{lowercase-owner-email}` with a boolean `isAdmin: true` field in Firestore, then publish `firestore.rules` in Firebase Console.
5. Configure the frontend environment with `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and `VITE_OWNER_EMAIL`. `VITE_FIREBASE_MEASUREMENT_ID` enables Analytics in supported browsers. The web-app settings are public configuration, not service-account credentials.
6. Certificate records can be added without an attachment. To upload an image or PDF, enable Firebase Storage and publish `storage.rules` as well as `firestore.rules`. Storage files are publicly readable, so only upload certificates intended for public display. Firebase may require a billing-plan change to enable Storage; check the current Firebase Console terms and costs before proceeding.

## Firebase Console setup (አማርኛ)

1. Firebase Console ውስጥ `novatech-synergy` ፕሮጀክትን ይክፈቱ። **Build → Authentication → Get started → Sign-in method** ይሂዱ፤ **Email/Password** አብርተው **Save** ይጫኑ።
2. **Authentication → Users → Add user** ይምረጡ። `digisbirhan21@gmail.com` እና ጠንካራ የይለፍ ቃል ያስገቡ። በድረ-ገጹ የOwner sign in ሲገቡ ኢሜይሉ ካልተረጋገጠ አፕሊኬሽኑ የማረጋገጫ ሊንክ ይልካል፤ ሊንኩን ከኢሜይልዎ ይክፈቱና እንደገና ይግቡ። Firestore ደንቦቹ የተረጋገጠ ኢሜይል (`email_verified == true`) ይፈልጋሉ።
3. **Firestore Database → Create database** ይምረጡ። `(default)` database በ**Production mode** ይፍጠሩና የሚፈልጉትን region ይምረጡ። አስቀድሞ ከተፈጠረ፣ ይህን ደረጃ ይዝለሉ።
4. **Firestore Database → Data** ይክፈቱ። `admins` የሚባል collection ይፍጠሩ፤ Document ID `digisbirhan21@gmail.com` ያድርጉ፤ `isAdmin` የሚባል **boolean** field ከ`true` እሴት ጋር ያክሉ።
5. **Firestore Database → Rules** ይክፈቱ። በrepository ውስጥ ያለውን `firestore.rules` ሙሉ በሙሉ ኮፒ አድርገው እዚያ ያለውን ደንብ ይተኩ፣ ከዚያ **Publish** ይጫኑ። `allow read, write: if false` አትጠቀሙ፤ የፕሮጀክቶች ዝርዝርን ይዘጋል።
6. በምስል/PDF የምታስቀምጡት ሰርተፊኬት ካለ፣ **Build → Storage → Get started** ይምረጡና Cloud Storageን ያንቁ። የFirebase Console የክፍያ ዕቅድ ማሻሻል ከጠየቀ፣ ከመቀጠልዎ በፊት ወቅታዊውን ዋጋና ውሎች ያረጋግጡ። ምስል/PDF ሳያያይዙ የሰርተፊኬት ዝርዝሮችን ብቻ ማስገባት Storage አይፈልግም። በStorage የሚቀመጡ ፋይሎች ለሁሉም የሚነበቡ ስለሆኑ በይፋ ማሳየት የሚፈልጉትን ብቻ ይጫኑ።
7. (አማራጭ) Firebase CLI ከተጫነ፣ repository ዋና አቃፊ ውስጥ ይህን በማስኬድ Firestore እና Storage ደንቦችን አንድ ላይ ያትሙ፦

   ```powershell
   npx firebase-tools@latest deploy --only firestore:rules,storage --project novatech-synergy
   ```

   ወይም በConsole ውስጥ **Firestore Database → Rules** ላይ `firestore.rules` እና **Storage → Rules** ላይ `storage.rules` ኮፒ አድርገው በተናጠል **Publish** ይጫኑ።
8. `client/.env.local` ውስጥ በ**Project settings → General → Your apps → Web app config** የተሰጡት ትክክለኛ የFirebase እሴቶች እንዳሉ ያረጋግጡ። `VITE_OWNER_EMAIL=digisbirhan21@gmail.com` መሆኑንም ያረጋግጡ። `VITE_FIREBASE_MEASUREMENT_ID` ለAnalytics አማራጭ ነው። የWeb API key እና App ID የምሳሌ ቦታ ይያዙ እሴቶች ከሆኑ የእውነተኛውን እሴት ይጠቀሙ።
9. Vite እየሰራ ከሆነ terminal ላይ `Ctrl+C` ይጫኑ። ከrepository ዋና አቃፊ ይህን ያስኪዱ፦

   ```powershell
   Set-Location .\client
   npm run dev
   ```

`client/.env.local` በGit አይገባም (`client/.gitignore` ይከላከለዋል)። እውነተኛውን Web API key እና App ID እስኪያስገቡ ድረስ Firebase ግንኙነት አይሰራም።

## Portfolio Q&A assistant

1. Enable **Firebase AI Logic** for the Firebase project and choose the Gemini Developer API provider.
2. Register a reCAPTCHA v3 provider for the web app in **Firebase Console → App Check**. Set its site key in `VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY` for the frontend build. The app initializes App Check before its Firestore and AI Logic requests when this key is configured.
3. Enforce App Check for Firebase AI Logic and, if desired, Firestore before making the site public. For local development, set `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN=true` in the local environment, run the app, and register the debug token printed in the browser console under **App Check → Apps → Manage debug tokens**. Keep the debug setting and token out of production and source control.
4. Restart Vite after changing environment variables. If App Check is not configured, AI Logic may reject chat requests when enforcement is enabled.

The assistant sends the visitor's question, recent chat turns, and a bounded set of public portfolio fields to Firebase AI Logic. It does not send local profile-editor data, email addresses, or phone numbers. Review the selected provider's usage limits and pricing before enabling the feature for public traffic; no-cost quotas can change.

## Build and hosting

Install the frontend dependencies and build the static site:

```powershell
npm --prefix client ci
npm --prefix client run build
```

Publish `client/dist` to Firebase Hosting or another static host. Configure SPA fallback to `index.html` for client-side routes, and provide the required `VITE_FIREBASE_*` values in the hosting provider's build environment. For production App Check, provide the reCAPTCHA v3 site key and do not set the debug-token flag. Rebuild after changing these values.

Never commit Firebase service-account keys or deploy permissive Firestore rules. Custom project writes are protected by the published Firestore rules; confirm the verified owner's admin document and email setting before opening the site to visitors. See [API.md](API.md) for the Firestore document contract.
