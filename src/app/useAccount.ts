import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { initializeAccount } from "../services/firebase";

export default function useAccount() {
  const [{ auth, db, error: firebaseError }] = useState(initializeAccount);
  const [userUID, setUserUID] = useState<string | false>(false);
  const [authLoading, setAuthLoading] = useState(!!auth);
  const [authError, setAuthError] = useState<unknown>(null);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(
      auth,
      (user) => {
        setUserUID(user ? user.uid : false);
        setAuthError(null);
        setAuthLoading(false);
      },
      (error) => {
        setAuthError(error);
        setAuthLoading(false);
      },
    );
  }, [auth]);

  return {
    auth,
    db,
    firebaseError,
    authError,
    authLoading,
    userUID,
    setUserUID,
  };
}
