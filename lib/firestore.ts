"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { db } from "@/lib/firebase";
import type { Board, BoardInput, Bookmark, BookmarkInput } from "@/lib/types";

function getCollection(name: "users" | "boards" | "bookmarks") {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  return collection(db, name);
}

function getTimestampValue(value: Board["createdAt"] | Bookmark["createdAt"]) {
  if (!value) {
    return 0;
  }

  if ("toMillis" in value && typeof value.toMillis === "function") {
    return value.toMillis();
  }

  return value instanceof Date ? value.getTime() : 0;
}

export async function upsertUserProfile(user: User) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  await setDoc(
    doc(db, "users", user.uid),
    {
      email: user.email ?? "",
      displayName: user.displayName ?? "",
      photoURL: user.photoURL ?? "",
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export function subscribeToBoards(
  userId: string,
  callback: (boards: Board[]) => void,
) {
  const boardsQuery = query(getCollection("boards"), where("userId", "==", userId));

  return onSnapshot(boardsQuery, (snapshot) => {
    callback(
      snapshot.docs
        .map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Board, "id">),
        }))
        .sort(
          (left, right) =>
            getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt),
        ),
    );
  });
}

export async function createBoard(userId: string, input: BoardInput) {
  const createdBoard = await addDoc(getCollection("boards"), {
    userId,
    name: input.name,
    description: input.description,
    backgroundImage: input.backgroundImage ?? "",
    createdAt: serverTimestamp(),
  });

  return createdBoard.id;
}

export async function deleteBoard(boardId: string) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const batch = writeBatch(db);
  const bookmarksSnapshot = await getDocs(
    query(getCollection("bookmarks"), where("boardId", "==", boardId)),
  );

  bookmarksSnapshot.forEach((bookmarkDoc) => {
    batch.delete(bookmarkDoc.ref);
  });

  batch.delete(doc(db, "boards", boardId));
  await batch.commit();
}

export function subscribeToBoard(
  boardId: string,
  callback: (board: Board | null) => void,
) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  return onSnapshot(doc(db, "boards", boardId), (snapshot) => {
    if (!snapshot.exists()) {
      callback(null);
      return;
    }

    callback({
      id: snapshot.id,
      ...(snapshot.data() as Omit<Board, "id">),
    });
  });
}

export function subscribeToBookmarks(
  _userId: string,
  boardId: string,
  callback: (bookmarks: Bookmark[]) => void,
) {
  const bookmarksQuery = query(
    getCollection("bookmarks"),
    where("boardId", "==", boardId),
  );

  return onSnapshot(bookmarksQuery, (snapshot) => {
    callback(
      snapshot.docs
        .map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Bookmark, "id">),
        }))
        .sort((left, right) => left.position - right.position),
    );
  });
}

export function subscribeToAllBookmarks(
  userId: string,
  callback: (bookmarks: Bookmark[]) => void,
) {
  const bookmarksQuery = query(
    getCollection("bookmarks"),
    where("userId", "==", userId),
  );

  return onSnapshot(bookmarksQuery, (snapshot) => {
    callback(
      snapshot.docs
        .map((item) => ({
          id: item.id,
          ...(item.data() as Omit<Bookmark, "id">),
        }))
        .sort(
          (left, right) =>
            getTimestampValue(right.createdAt) - getTimestampValue(left.createdAt),
        ),
    );
  });
}

export async function createBookmark(userId: string, input: BookmarkInput) {
  await addDoc(getCollection("bookmarks"), {
    ...input,
    userId,
    position: input.position ?? Date.now(),
    createdAt: serverTimestamp(),
  });
}

export async function updateBookmark(
  bookmarkId: string,
  input: Partial<BookmarkInput>,
) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  await updateDoc(doc(db, "bookmarks", bookmarkId), input);
}

export async function deleteBookmark(bookmarkId: string) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  await deleteDoc(doc(db, "bookmarks", bookmarkId));
}

export async function reorderBookmarks(bookmarks: Bookmark[]) {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const batch = writeBatch(db);

  bookmarks.forEach((bookmark, index) => {
    batch.update(doc(getCollection("bookmarks"), bookmark.id), {
      position: index * 1000,
    });
  });

  await batch.commit();
}
