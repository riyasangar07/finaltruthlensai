import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDHJfEjqeoK8KRoUYKWLZFNZvzkYwYLbII",
  authDomain: "riyasproject-68bfe.firebaseapp.com",
  projectId: "riyasproject-68bfe",
  storageBucket: "riyasproject-68bfe.firebasestorage.app",
  messagingSenderId: "784671188951",
  appId: "1:784671188951:web:ac569a13a905a57c2ccd92",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
