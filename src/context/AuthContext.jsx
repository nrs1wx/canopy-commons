import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth';
import { auth, authPersistence, firebaseReady } from '../services/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return undefined;
    }
    let unsubscribe = () => {};
    authPersistence.then(() => {
      unsubscribe = onAuthStateChanged(auth, (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      }, (authError) => {
        setError(authError.message);
        setLoading(false);
      });
    }).catch((authError) => {
      setError(authError.message);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = useCallback(async (email, password) => {
    setError('');
    if (!auth) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* values from .env.example first.');
    return signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUp = useCallback(async ({ name, email, password }) => {
    setError('');
    if (!auth) throw new Error('Firebase is not configured. Add the VITE_FIREBASE_* values from .env.example first.');
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    const { createProfile } = await import('../services/userData');
    await createProfile(credential.user.uid, { displayName: name, email: credential.user.email });
    setUser(credential.user);
    return credential.user;
  }, []);

  const logout = useCallback(async () => {
    if (auth) await signOut(auth);
  }, []);

  const value = useMemo(() => ({ user, loading, error, firebaseReady, signIn, signUp, logout }), [user, loading, error, signIn, signUp, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
