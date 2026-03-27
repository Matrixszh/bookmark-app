# Architectural Decisions

## 1. App Router with server-first composition

- Pages and layouts remain server components by default.
- Interactive surfaces such as auth, Firestore listeners, drag-and-drop, and modal workflows are isolated into client components.
- This keeps the routing layer lightweight while still supporting rich client interactivity where required.

## 2. Firebase client SDK for auth and realtime Firestore

- Authentication uses the Firebase web SDK with local persistence for seamless session continuity.
- Firestore listeners use `onSnapshot` in client components to provide realtime updates for boards and bookmarks.
- User profile documents are upserted on sign-in to keep the `users` collection in sync.

## 3. Route Handlers for metadata and uploads

- `/api/metadata` fetches remote HTML server-side and extracts title, description, preview image, and favicon.
- `/api/upload` handles secure Cloudinary uploads using server-only credentials.
- Secrets never reach the browser.

## 4. Cloudinary for media optimization

- Board covers and custom bookmark preview images are uploaded to Cloudinary instead of storing raw assets directly in Firestore.
- Uploads use automatic format and quality optimization to reduce payload size and improve rendering performance.

## 5. Flat Firestore collections

- The data model uses top-level `users`, `boards`, and `bookmarks` collections.
- This matches the requested schema and keeps queries straightforward for dashboard and board views.
- Bookmarks store `boardId` and `userId` for filtering and ownership.

## 6. Client-side sorting to reduce setup friction

- Firestore query results are sorted client-side for boards and bookmarks.
- This avoids depending on composite indexes for the current MVP query patterns.
- The tradeoff is slightly more client work in exchange for simpler setup and fewer runtime index errors.

## 7. Shadcn-style component patterns without CLI lock-in

- The UI uses Radix primitives and shadcn-inspired utility components for dialogs, buttons, dropdowns, alerts, inputs, and avatars.
- This keeps components composable, accessible, and easy to extend without introducing extra scaffolding requirements.

## 8. Drag-and-drop with stable persisted positions

- `@dnd-kit` powers card reordering on board pages.
- Bookmark positions are re-saved to Firestore after each drag operation using spaced numeric positions.
- Realtime listeners immediately reflect the new order for every subscribed client.

## 9. Vercel-ready deployment posture

- The app relies on standard Next.js Route Handlers and environment variables, which map directly to Vercel.
- Next Image remote patterns are enabled for external metadata images and favicon rendering.
- Turbopack root is explicitly set to avoid workspace root ambiguity during builds.
