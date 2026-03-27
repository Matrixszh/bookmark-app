# LumiList

LumiList is a production-ready visual bookmark manager built with Next.js App Router, TypeScript, Tailwind CSS, Firebase Authentication, Firestore, Cloudinary, and shadcn-style UI primitives.

## Features

- Firebase email/password authentication and Google sign-in
- Persistent client auth session
- Board dashboard with create and delete actions
- Visual board pages with real-time Firestore listeners
- Bookmark CRUD with metadata autofill from `/api/metadata`
- Drag-and-drop ordering with `@dnd-kit`
- Cloudinary uploads for board covers and custom bookmark preview images
- Responsive glassmorphism-inspired dark UI
- Keyboard shortcut with `Ctrl/Cmd + K` to open the add bookmark modal

## Tech Stack

- Next.js 16 App Router
- TypeScript
- Tailwind CSS 4
- Firebase Auth + Firestore
- Cloudinary
- Radix primitives with shadcn-style component patterns
- Vercel-ready deployment target

## Environment Variables

Create a `.env.local` file in the project root and add:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Important notes:

- The `NEXT_PUBLIC_*` variables are safe to expose to the browser and come from your Firebase web app config.
- The Cloudinary secret must stay server-side only. Do not expose it in client code.
- After changing `.env.local`, restart the dev server.

## Firebase Setup

### 1. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **Create a project**.
3. Enter a project name.
4. You can keep Google Analytics off for this project unless you specifically want it.
5. Wait for the project to finish provisioning.

### 2. Add a web app to the Firebase project

1. Open your Firebase project.
2. Click the **Web** icon to add a web app.
3. Give it a name such as `lumilist-web`.
4. You do not need Firebase Hosting for this setup.
5. Firebase will show a config object with values like:
   - `apiKey`
   - `authDomain`
   - `projectId`
6. Copy those values into `.env.local`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
```

### 3. Enable Authentication

1. In Firebase Console, go to **Authentication**.
2. Click **Get started**.
3. Open the **Sign-in method** tab.
4. Enable **Email/Password**.
5. Enable **Google**:
   - Click Google
   - Toggle **Enable**
   - Choose a support email
   - Save

### 4. Check authorized domains

1. In **Authentication** > **Settings** > **Authorized domains**, make sure:
   - `localhost` is present for local development
   - your Vercel domain is added later when you deploy

### 5. Create Firestore

1. In Firebase Console, open **Firestore Database**.
2. Click **Create database**.
3. Choose a location close to your users.
4. For quick local setup, you can start in test mode.
5. For production, replace test rules with proper ownership rules before going live.

### 6. Recommended Firestore rules

The app uses client-side Firestore access, so rules matter. A good starting point is to allow users to read and write only their own documents.

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /boards/{boardId} {
      allow read, create, update, delete: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
      allow read, update, delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
    }

    match /bookmarks/{bookmarkId} {
      allow create: if request.auth != null
        && request.resource.data.userId == request.auth.uid;
      allow read, update, delete: if request.auth != null
        && resource.data.userId == request.auth.uid;
    }
  }
}
```

If you use the rules above:

- `users` documents are private to the signed-in user
- `boards` can only be managed by the owner
- `bookmarks` can only be managed by the owner

### 7. Firebase collections used by this app

The app creates and reads these top-level collections:

- `users`
- `boards`
- `bookmarks`

The `bookmarks` collection stores:

- `userId`
- `boardId`
- `title`
- `url`
- `image`
- `favicon`
- `description`
- `position`
- `createdAt`

### 8. Common Firebase issues

- If Google sign-in fails, re-check the Google provider is enabled.
- If Firestore requests fail with permission errors, update your Firestore rules.
- If auth works locally but not on Vercel, add your deployed domain to Firebase authorized domains.
- If the app says Firebase is not configured, confirm `.env.local` is in the project root and restart the dev server.

## Cloudinary Setup

### 1. Create a Cloudinary account

1. Go to [Cloudinary](https://cloudinary.com/).
2. Create an account or log in.
3. Open the dashboard.

### 2. Copy the Cloudinary credentials

From the Cloudinary dashboard, copy:

- Cloud name
- API key
- API secret

Add them to `.env.local`:

```bash
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. How this project uses Cloudinary

This app uploads:

- board background images
- custom bookmark preview images

Uploads go through the server route `/api/upload`, not directly from the browser to Cloudinary. That means:

- the API secret stays on the server
- uploaded images come back as secure URLs
- the app stores those URLs in Firestore
- images are optimized with automatic format and quality settings

### 4. No extra upload preset required

This project uses the Cloudinary server SDK with your API key and secret, so you do not need to create an unsigned upload preset for the current flow.

### 5. Common Cloudinary issues

- If uploads fail, verify all three Cloudinary environment variables are present.
- If the app can build but uploads fail at runtime, confirm the secret is set in both local and deployed environments.
- If images upload but do not appear, check the returned URL in Firestore and confirm the upload succeeded in the Cloudinary Media Library.

## Local Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### First local test checklist

After setup, verify this flow:

1. Start the app.
2. Create an account with email/password or sign in with Google.
3. Create a board.
4. Upload a board cover image.
5. Open the board and add a bookmark using a URL.
6. Click metadata fetch to auto-fill title and image.
7. Save the bookmark.
8. Drag bookmarks to confirm ordering persists.

## Verification

Run the quality checks:

```bash
npm run lint
npm run typecheck
npm run build
```

## Deployment

The project is ready for Vercel:

1. Import the repository into Vercel.
2. Set the same environment variables in the Vercel project.
3. Deploy.

## Notes

- Metadata extraction runs on the server through a Route Handler.
- Firestore board and bookmark lists are sorted client-side to avoid extra composite index requirements.
- Cloudinary uploads are optimized with automatic format and quality settings.
- Architectural decisions are documented in `DECISIONS.md`.
