"use client";

import { createContext, useEffect, useState } from "react";
import { onIdTokenChanged, signOut as firebaseSignOut, type User } from "firebase/auth";

import { auth } from "@/lib/firebase/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  syncSessionCookie: (user: User) => Promise<void>;
  signOutUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

async function syncSessionCookie(user: User) {
  const idToken = await user.getIdToken();

  await fetch("/api/auth/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      idToken
    })
  });
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onIdTokenChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setLoading(false);

      if (!nextUser) {
        return;
      }

      try {
        await syncSessionCookie(nextUser);
      } catch {
        return;
      }
    });

    return unsubscribe;
  }, []);

  async function signOutUser() {
    await fetch("/api/auth/session", {
      method: "DELETE"
    }).catch(() => undefined);

    await firebaseSignOut(auth);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        syncSessionCookie,
        signOutUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

