import { initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

export function initializeAccount(): {
  auth: Auth | null;
  db: Firestore | null;
  error: unknown;
} {
  try {
    const app = initializeApp({
      apiKey: import.meta.env.REACT_APP_API_KEY,
      authDomain: import.meta.env.REACT_APP_AUTH_DOMAIN,
      projectId: import.meta.env.REACT_APP_PROJECT_ID,
      storageBucket: import.meta.env.REACT_APP_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.REACT_APP_MESSAGING_SENDER_ID,
      appId: import.meta.env.REACT_APP_APP_ID,
      measurementId: import.meta.env.REACT_APP_MEASUREMENT_ID,
    });
    return { auth: getAuth(app), db: getFirestore(app), error: null };
  } catch (error) {
    return { auth: null, db: null, error };
  }
}
