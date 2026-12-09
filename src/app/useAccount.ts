import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { initializeAccount } from "../services/firebase";

export default function useAccount() {
  const [{ auth, db, error: firebaseError }] = useState(initializeAccount);
  const [{ userUID, authRevision }, setIdentity] = useState<{
    userUID: string | false;
    authRevision: number;
  }>({
    userUID: false,
    authRevision: 0,
  });
  const setUserUID = useCallback((nextUserUID: string | false) => {
    setIdentity((current) =>
      current.userUID === nextUserUID
        ? current
        : { userUID: nextUserUID, authRevision: current.authRevision + 1 },
    );
  }, []);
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
  }, [auth, setUserUID]);

  return {
    auth,
    db,
    firebaseError,
    authError,
    authLoading,
    authRevision,
    userUID,
    setUserUID,
  };
}
