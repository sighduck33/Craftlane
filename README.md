# Craftlane — Portfolio, Services & Enquiry Website

A minimalist, responsive web application for **Craftlane** built with React, TypeScript, Vite, and Tailwind CSS v4. It is structured to connect directly to **Firebase Firestore** and **Firebase Authentication** once provisioned.

## Project Structure

```text
src/
  assets/images/        Editorial studio imagery bundled by Vite
  components/           Reusable UI components (Header, Footer, Button, SafeImage, EmptyState, ProjectDetailModal)
  config/               Environment configuration checker (firebaseStatus.ts)
  context/              Shared React context for loading public content
  pages/                Public pages (Home, Portfolio, Services, Pricing, Contact) and protected Admin page (/admin)
  services/             Database access layer (ready to wire to Firestore)
  types/                Shared TypeScript interfaces
  utils/                Safe URL/WhatsApp/Instagram helpers and form validation
  index.css             Central CSS variable palette and typography tokens
```

## Customising the Palette

Open `src/index.css` and adjust the `:root` CSS variables:
- `--color-canvas` / `--color-canvas-subtle`: neutral page backgrounds
- `--color-surface` / `--color-border`: card surfaces and hairline dividers
- `--color-ink` / `--color-ink-muted`: typography colors
- `--color-accent` / `--color-accent-hover`: primary call-to-action color

## Local Development

```bash
npm install
npm run dev
```

The development server runs on **http://localhost:3000**.

## Environment Variables

Copy `.env.example` to `.env` and fill in your Firebase Web App values:

```bash
cp .env.example .env
```

Required variables:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_DATABASE_ID` (optional, if using a named Firestore database)

Never commit `.env` files or private service-account credentials to GitHub.

## Firebase Setup & Admin Access

1. Approve the Firebase setup prompt in AI Studio (or create a Firebase project manually in the Firebase Console with **Firestore Database** and **Authentication** enabled).
2. Enable **Google Sign-In** (or your preferred sign-in provider) inside Firebase Authentication.
3. Do **not** expose public admin registration. Grant admin access by creating a document at `admins/{uid}` for your authorized administrator UID and enforcing it in Firestore Security Rules.
4. Keep portfolio items, services, pricing, enquiries, and site settings in Firestore collections:
   - `projects`
   - `services`
   - `pricing`
   - `settings/public`
   - `enquiries`
   - `admins/{uid}`

## Building & Cloud Run Deployment

```bash
npm run build
```

A `Dockerfile` is included for Google Cloud Run deployment. Pass the public `VITE_FIREBASE_*` build arguments during container build, then deploy to Cloud Run on port `8080`.
