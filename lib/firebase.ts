"use client";

import { initializeApp, getApps, getApp } from "firebase/app";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getAuth,
  setPersistence,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getFirebaseClientEnv, hasFirebaseClientEnv } from "@/lib/env";

const firebaseApp = hasFirebaseClientEnv()
  ? getApps().length
    ? getApp()
    : initializeApp(getFirebaseClientEnv())
  : null;

export const auth = firebaseApp ? getAuth(firebaseApp) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

let persistenceConfigured = false;

export async function configureAuthPersistence() {
  if (!auth || persistenceConfigured) {
    return;
  }

  await setPersistence(auth, browserLocalPersistence);
  persistenceConfigured = true;
}
