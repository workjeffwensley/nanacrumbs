"use client";

import {
  createContext,
  useCallback,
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
  signOut as fbSignOut,
  updateProfile as fbUpdateProfile,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "./firebase/client";
import { data, localDb } from "./data";
import type { UserProfile } from "./types";

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  role: "customer" | "admin";
  phone?: string;
  address?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  demo: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (input: { name: string; email: string; phone: string; password: string }) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  saveProfile: (patch: Partial<Pick<UserProfile, "name" | "phone" | "address">>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toAuthUser(profile: UserProfile | null, fallbackUid: string, fallbackEmail: string): AuthUser {
  return {
    uid: profile?.uid ?? fallbackUid,
    email: profile?.email || fallbackEmail,
    name: profile?.name || fallbackEmail.split("@")[0] || "Friend",
    role: profile?.role === "admin" ? "admin" : "customer",
    phone: profile?.phone ?? "",
    address: profile?.address ?? "",
  };
}

function friendlyAuthError(code: string, message: string): Error {
  const map: Record<string, string> = {
    "auth/invalid-credential": "Incorrect email or password. Please try again.",
    "auth/invalid-login-credentials": "Incorrect email or password. Please try again.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Incorrect email or password. Please try again.",
    "auth/email-already-in-use": "An account with this email already exists. Try signing in.",
    "auth/weak-password": "Please choose a password with at least 6 characters.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/network-request-failed": "Network problem. Check your connection and try again.",
  };
  return new Error(map[code] ?? message.replace("Firebase: ", ""));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    if (isFirebaseConfigured) {
      const unsub = onAuthStateChanged(getFirebaseAuth(), async (fbUser) => {
        if (cancelled) return;
        if (!fbUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        try {
          let profile = await data.getProfile(fbUser.uid);
          if (!profile) {
            profile = {
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split("@")[0] || "Friend",
              email: fbUser.email ?? "",
              phone: fbUser.phoneNumber ?? "",
              role: "customer",
              createdAt: Date.now(),
            };
            await data.saveProfile(profile);
          }
          if (!cancelled) setUser(toAuthUser(profile, fbUser.uid, fbUser.email ?? ""));
        } catch {
          if (!cancelled) setUser(toAuthUser(null, fbUser.uid, fbUser.email ?? ""));
        } finally {
          if (!cancelled) setLoading(false);
        }
      });
      return () => {
        cancelled = true;
        unsub();
      };
    }

    const session = localDb.demoSession();
    if (!session) {
      setLoading(false);
      return;
    }
    data
      .getProfile(session.uid)
      .then((profile) => {
        if (!cancelled) setUser(toAuthUser(profile, session.uid, session.email));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (isFirebaseConfigured) {
      try {
        const cred = await signInWithEmailAndPassword(getFirebaseAuth(), email.trim(), password);
        const profile = await data.getProfile(cred.user.uid);
        const next = toAuthUser(profile, cred.user.uid, cred.user.email ?? email);
        setUser(next);
        return next;
      } catch (err: any) {
        throw friendlyAuthError(err?.code ?? "", err?.message ?? "Unable to sign in.");
      }
    }
    try {
      const session = await localDb.demoSignIn(email, password);
      const profile = await data.getProfile(session.uid);
      const next = toAuthUser(profile, session.uid, session.email);
      setUser(next);
      return next;
    } catch (err: any) {
      throw new Error(err?.message ?? "Unable to sign in.");
    }
  }, []);

  const signUp = useCallback(
    async (input: { name: string; email: string; phone: string; password: string }) => {
      if (isFirebaseConfigured) {
        try {
          const cred = await createUserWithEmailAndPassword(
            getFirebaseAuth(),
            input.email.trim(),
            input.password,
          );
          await fbUpdateProfile(cred.user, { displayName: input.name.trim() });
          const profile: UserProfile = {
            uid: cred.user.uid,
            name: input.name.trim(),
            email: input.email.trim().toLowerCase(),
            phone: input.phone.trim(),
            role: "customer",
            createdAt: Date.now(),
          };
          await data.saveProfile(profile);
          const next = toAuthUser(profile, cred.user.uid, profile.email);
          setUser(next);
          return next;
        } catch (err: any) {
          throw friendlyAuthError(err?.code ?? "", err?.message ?? "Unable to create account.");
        }
      }
      try {
        const session = await localDb.demoSignUp(
          input.name,
          input.email,
          input.phone,
          input.password,
        );
        const profile = await data.getProfile(session.uid);
        const next = toAuthUser(profile, session.uid, session.email);
        setUser(next);
        return next;
      } catch (err: any) {
        throw new Error(err?.message ?? "Unable to create account.");
      }
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (isFirebaseConfigured) {
      await fbSignOut(getFirebaseAuth());
    } else {
      localDb.demoSignOut();
    }
    setUser(null);
  }, []);

  const saveProfile = useCallback(
    async (patch: Partial<Pick<UserProfile, "name" | "phone" | "address">>) => {
      if (!user) throw new Error("Please sign in first.");
      const profile: UserProfile = {
        uid: user.uid,
        name: patch.name ?? user.name,
        email: user.email,
        phone: patch.phone ?? user.phone ?? "",
        address: patch.address ?? user.address ?? "",
        role: user.role,
        createdAt: Date.now(),
      };
      await data.saveProfile(profile);
      if (isFirebaseConfigured && patch.name) {
        const fbUser = getFirebaseAuth().currentUser;
        if (fbUser) await fbUpdateProfile(fbUser, { displayName: patch.name });
      }
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, demo: !isFirebaseConfigured, signIn, signUp, signOut, saveProfile }),
    [user, loading, signIn, signUp, signOut, saveProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
