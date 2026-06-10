import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const enabled = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);
const app = enabled ? initializeApp(config) : null;

export const firebaseAuth = app ? getAuth(app) : null;
export const signInWithGoogle = async () => {
  if (!firebaseAuth) throw new Error("Firebase auth is not configured");
  const provider = new GoogleAuthProvider();
  return signInWithPopup(firebaseAuth, provider);
};
