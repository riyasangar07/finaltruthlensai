"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  User, 
  signOut,
  setPersistence,
  browserLocalPersistence
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  userProfile: any | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const setupAuth = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch (error) {
        console.error("Auth persistence setup failed:", error);
      }

      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        // Only trigger loading for state changes if we aren't already handling a redirect
        if (!currentUser) {
          setUser(null);
          setUserProfile(null);
          setLoading(false);
          return;
        }

        try {
          setUser(currentUser);

          const userRef = doc(db, "users", currentUser.uid);
          const userSnap = await getDoc(userRef);

          let profileData;

          if (userSnap.exists()) {
            profileData = userSnap.data();
            try {
              await updateDoc(userRef, { updatedAt: serverTimestamp() });
            } catch (e) {
              console.warn("Could not update updatedAt timestamp", e);
            }
          } else {
            profileData = {
              uid: currentUser.uid,
              fullName: currentUser.displayName || "TruthLens User",
              email: currentUser.email || "",
              photoURL: currentUser.photoURL || "",
              authProvider: currentUser.providerData?.[0]?.providerId === "google.com" ? "google" : "password",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            };

            try {
              await setDoc(userRef, profileData);
            } catch (e) {
              console.error("Firestore user profile sync failed:", e);
            }
          }
          setUserProfile(profileData);
        } catch (error) {
          console.error("AuthContext profile sync error:", error);
        } finally {
          setLoading(false);
        }
      });

      return unsubscribe;
    };

    const unsubscribePromise = setupAuth();
    return () => {
      unsubscribePromise.then(unsub => unsub());
    };
  }, []);

  const logout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
