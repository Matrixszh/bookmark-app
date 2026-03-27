"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth, configureAuthPersistence, googleProvider } from "@/lib/firebase";
import { upsertUserProfile } from "@/lib/firestore";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  authAvailable: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(Boolean(auth));

  useEffect(() => {
    if (!auth) {
      return;
    }

    void configureAuthPersistence().catch(() => undefined);

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (nextUser) {
        await upsertUserProfile(nextUser).catch(() => undefined);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authAvailable: Boolean(auth),
      async signIn(email, password) {
        if (!auth) {
          throw new Error("Firebase is not configured.");
        }

        await configureAuthPersistence();
        await signInWithEmailAndPassword(auth, email, password);
      },
      async signUp(name, email, password) {
        if (!auth) {
          throw new Error("Firebase is not configured.");
        }

        await configureAuthPersistence();
        const credentials = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );

        if (name) {
          await updateProfile(credentials.user, {
            displayName: name,
          });
        }

        await upsertUserProfile(credentials.user);
      },
      async signInWithGoogle() {
        if (!auth) {
          throw new Error("Firebase is not configured.");
        }

        await configureAuthPersistence();
        const credentials = await signInWithPopup(auth, googleProvider);
        await upsertUserProfile(credentials.user);
      },
      async signOut() {
        if (!auth) {
          return;
        }

        await firebaseSignOut(auth);
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
