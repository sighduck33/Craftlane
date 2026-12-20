# Craftlane — Portfolio, Services & Enquiry Website

A minimalist, responsive web application for **Craftlane** built with React, TypeScript, Vite, Tailwind CSS v4, **Firebase Authentication (Google Sign-In)**, and **Cloud Firestore** — designed to stay within **Spark / free-tier quotas** with zero paid APIs, no Cloud Functions, and no Firebase Storage billing requirements.

## Project Structure

```text
src/
  assets/images/        Editorial studio imagery bundled by Vite
  components/           Reusable UI components (Header, Footer, Button, SafeImage, EmptyState, ProjectDetailModal, ErrorBoundary)
  components/admin/     Single-admin CRUD managers (Projects, Services, Pricing, Settings, Enquiries)
  config/               Firebase SDK init, explicit database ID, error wrapper, and connection status
  context/              AuthContext (Google Sign-In + backend admin check) and ContentContext (public data)
  pages/                Home, Portfolio, Services, Pricing, Contact, and Admin (/admin)
  services/             Cloud Firestore read/write helpers (craftlaneService.ts)
  types/                Shared TypeScript interfaces matching firebase-blueprint.json
  utils/                Safe URL/WhatsApp/Instagram helpers and enquiry validation
  index.css             Central CSS variable palette and typography tokens
firestore.rules         Strict single-admin Firestore Security Rules
firestore.indexes.json  Composite indexes for published/visible queries
firebase-blueprint.json Data schema blueprint
security_spec.md        Security invariants and adversarial test cases
```

## No-Cost Plan Notes
- Uses **Firebase Authentication (Google Sign-In)** and **Cloud Firestore free quota** only.
- Uses **validated external HTTPS image URLs** for portfolio and service imagery (no Firebase Storage enabled).
- No Cloud Functions, paid extensions, or paid APIs are used.
- **Note on hosting:** Cloud Run and Firebase App Hosting typically require a linked billing account. For ₹0 hosting, deploy the static `dist/` output to a free static host (for example, Firebase Hosting Spark plan, Cloudflare Pages, or GitHub Pages).

## Provisioned Firebase Project (AI Studio)
- **Project ID:** `cryptic-stratum-8m2sj`
- **Firestore Database ID:** `ai-studio-craftlane-a1367e88-3152-4ff9-8968-f52b51fdc506`
- **Config file:** `firebase-applet-config.json` (used automatically inside AI Studio; public web config only)

## Environment Variables (for external builds)
Copy `.env.example` to `.env` if building outside AI Studio (public Firebase web keys only — never commit private secrets or service-account keys):
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID`

## First-Time Single-Admin Setup (CRITICAL)

Craftlane enforces **exactly ONE administrator UID** inside `firestore.rules`. No client-writable `admins` collection or public registration exists.

1. In the Firebase Console (`cryptic-stratum-8m2sj`), verify **Authentication → Sign-in method → Google** is enabled.
2. Open `/admin` on Craftlane and click **Sign in with Google**.
3. The **Access denied / First-time owner setup** screen will display your exact **Firebase UID**. Click **Copy UID**.
4. Paste that UID into `function adminUid()` inside `firestore.rules`:
   ```js
   function adminUid() {
     return 'YOUR_EXACT_FIREBASE_UID';
   }
   ```
5. Redeploy Firestore Security Rules (ask in chat to redeploy via AI Studio, or run `firebase deploy --only firestore:rules`).
6. Return to `/admin` and click **Re-check authorization**. All CRUD tabs will unlock immediately for your UID only.

While `adminUid()` is empty (`''`), **all** admin writes, unpublished reads, and enquiry reads stay disabled.

## Firestore Data Structure
- `projects/{projectId}` — `title`, `shortDescription`, `fullDescription`, `category`, `images[]`, `technologies[]`, `projectUrl`, `featured`, `published`, `createdAt`, `updatedAt`
- `services/{serviceId}` — `title`, `description`, `imageUrl`, `deliverables[]`, `turnaroundNote`, `visible`, `displayOrder`, `createdAt`, `updatedAt`
- `pricing/{pricingId}` — `title`, `pricingType` (`fixed` | `starting` | `custom`), `amount`, `currency`, `unitLabel`, `description`, `notes`, `visible`, `displayOrder`, `createdAt`, `updatedAt`
- `settings/public` — `brandName`, `tagline`, `introduction`, `whatsappNumber`, `instagramUrl`, `contactEmail`, `locationLabel`, `customQuoteNote`, `updatedAt`
- `enquiries/{enquiryId}` — `name`, `email`, `phone`, `serviceInterest`, `message`, `createdAt` (validated public `create` only; read/delete strictly admin-only)
- `adminMeta/{docId}` — protected read check used by `/admin` to verify backend rule authorization

## Local Development & Verification

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint       # tsc --noEmit
npx eslint firestore.rules
npm run build      # production bundle in dist/
```

## Customising the Palette
Edit the `:root` CSS variables inside `src/index.css`.
