import { initializeApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const siteId: string = import.meta.env.VITE_SITE_ID || "";

export const firebaseReady = Boolean(
  config.apiKey && config.projectId && config.appId && siteId,
);

export const db: Firestore | null = firebaseReady
  ? getFirestore(initializeApp(config))
  : null;
