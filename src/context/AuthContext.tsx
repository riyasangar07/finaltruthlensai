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
    // Enable local persistence for authentication
    const setupAuth = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch (error) {
        console.error("Auth persistence setup failed:", error);
      }

      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        setLoading(true);
        console.log("Auth state change - User ID:", currentUser?.uid);

        try {
          if (currentUser) {
            setUser(currentUser);

            const userRef = doc(db, "users", currentUser.uid);
            const userSnap = await getDoc(userRef);

            let profileData;

            if (userSnap.exists()) {
              profileData = userSnap.data();
              // Update timestamp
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
                console.error("Firestore user profile creation failed:", e);
                // We still let them proceed as they are authenticated in Firebase Auth
              }
            }
            setUserProfile(profileData);
          } else {
            setUser(null);
            setUserProfile(null);
          }
        } catch (error) {
          console.error("AuthContext profile error:", error);
          if (currentUser) {
            setUser(currentUser); // Keep user object even if profile fetch fails
          }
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
