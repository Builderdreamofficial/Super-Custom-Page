# Super-Custom-Page

`Super-Custom-Page` is a full-stack direct-link profile app inspired by the custom-page style of sites like `guns.lol`, but built with its own account system and private dashboard flow.

## Stack

- Next.js App Router
- React + Tailwind CSS
- Firebase Auth, Firestore, and Storage
- Vercel deployment target

## Features

- Email/password signup and login with Firebase Auth
- Auto-created user account and profile document on signup
- Protected owner dashboard with Firebase session cookies
- Unique usernames published at `/${username}`
- Public page with description, links, avatar, music, and view counter
- Upload support for avatar, music, and background image
- Image, solid, or gradient page backgrounds
- English and French UI dictionaries
- SEO metadata for app pages and public profile pages

## Project Structure

```text
app/                 App Router pages, API routes, dynamic username pages
components/          Client and server UI components
hooks/               Auth and locale hooks
lib/                 Firebase setup, auth helpers, profile data logic
messages/            App dictionaries used by the i18n layer
firestore.rules      Firestore security rules
storage.rules        Firebase Storage security rules
```

## Install

```bash
npm install
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in every value.

```bash
cp .env.example .env.local
```

Client variables:

- `NEXT_PUBLIC_APP_URL`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Server variables:

- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

Important:

- Keep `FIREBASE_PRIVATE_KEY` wrapped in quotes.
- Preserve the `\n` line breaks exactly as shown in `.env.example`.
- Add the same variables in Vercel before deploying.

## Firebase Setup

### 1. Create the Firebase project

1. Create a project in the Firebase Console.
2. Add a Web App.
3. Copy the Web App config into the `NEXT_PUBLIC_FIREBASE_*` variables.

### 2. Enable Authentication

1. Open `Authentication -> Sign-in method`.
2. Enable `Email/Password`.
3. Add your local and production domains to Firebase Authorized Domains if needed.

### 3. Create Firestore

1. Open `Firestore Database`.
2. Create the database.
3. Deploy the included rules:

```bash
firebase deploy --only firestore:rules
```

### 4. Create Storage

1. Open `Storage`.
2. Create the default bucket.
3. Deploy the included rules:

```bash
firebase deploy --only storage
```

### 5. Create a Service Account

1. Open `Project settings -> Service accounts`.
2. Generate a private key.
3. Use the generated values for:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY`

## Run Locally

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push the project to your GitHub repository.
2. Import the repository into Vercel.
3. Add every environment variable from `.env.local`.
4. Deploy.

## Security Notes

- Dashboard routes are protected by an httpOnly Firebase session cookie and middleware.
- Public pages can be viewed by direct link, but editing is restricted to the authenticated owner dashboard.
- Username uniqueness is enforced server-side with Firestore transactions and a dedicated `usernames` collection.
- Storage uploads are scoped to `users/{uid}/...` and protected by `storage.rules`.
- Public profile pages use server-side data reads only; visitors cannot modify profile content.

## Useful Scripts

```bash
npm run dev
npm run build
npm run start
npm run typecheck
```
