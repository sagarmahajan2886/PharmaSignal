import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';

export type SubscriberAuthProvider = 'google' | 'individual';

export interface ActiveSubscriber {
  uid: string | null;
  email: string;
  displayName: string;
  photoURL?: string;
  authProvider: SubscriberAuthProvider;
  fortnightlyBrief: boolean;
  monthlyReview: boolean;
}

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  subscriber: ActiveSubscriber | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInAsIndividual: (email: string, displayName?: string) => Promise<boolean>;
  updateDeliveryPreferences: (prefs: {
    fortnightlyBrief: boolean;
    monthlyReview: boolean;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const INDIVIDUAL_STORAGE_KEY = 'pharmasignal_individual_subscriber';
const SUBSCRIBERS_LIST_KEY = 'pharmasignal_subscribers';

function readStoredIndividualSubscriber(): ActiveSubscriber | null {
  try {
    const raw = localStorage.getItem(INDIVIDUAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.email === 'string' && parsed.email.includes('@')) {
      return {
        uid: null,
        email: parsed.email,
        displayName:
          typeof parsed.displayName === 'string' && parsed.displayName.trim()
            ? parsed.displayName.trim().slice(0, 120)
            : parsed.email.split('@')[0],
        authProvider: 'individual',
        fortnightlyBrief: parsed.fortnightlyBrief !== false,
        monthlyReview: parsed.monthlyReview !== false,
      };
    }
  } catch {
    // Ignore storage read failures
  }
  return null;
}

function persistLocalSubscriberList(email: string, displayName?: string, authProvider?: SubscriberAuthProvider) {
  try {
    const existingList = JSON.parse(localStorage.getItem(SUBSCRIBERS_LIST_KEY) || '[]');
    if (
      Array.isArray(existingList) &&
      !existingList.some((item) => item?.email?.toLowerCase() === email.toLowerCase())
    ) {
      existingList.push({
        email,
        displayName: displayName || undefined,
        authProvider: authProvider || 'individual',
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem(SUBSCRIBERS_LIST_KEY, JSON.stringify(existingList));
    }
  } catch {
    // Ignore storage errors
  }
}

async function syncSubscriberToServer(
  email: string,
  displayName: string,
  authProvider: SubscriberAuthProvider
) {
  const response = await fetch('/api/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      displayName,
      authProvider,
    }),
  });
  if (!response.ok) {
    throw new Error('Subscription request failed.');
  }
  persistLocalSubscriberList(email, displayName, authProvider);
  return response.json().catch(() => ({ success: true }));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [subscriber, setSubscriber] = useState<ActiveSubscriber | null>(() =>
    readStoredIndividualSubscriber()
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const syncGoogleProfileInFirestore = useCallback(async (user: User): Promise<ActiveSubscriber> => {
    const email = (user.email || '').trim().slice(0, 254);
    const displayName = (user.displayName || email.split('@')[0] || 'Subscriber').trim().slice(0, 120);
    const photoURL = (user.photoURL || '').trim().slice(0, 500);
    const docPath = `subscribers/${user.uid}`;
    const ref = doc(db, 'subscribers', user.uid);

    let fortnightlyBrief = true;
    let monthlyReview = true;

    let snapExists = false;
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        snapExists = true;
        const data = snap.data();
        fortnightlyBrief = data.fortnightlyBrief !== false;
        monthlyReview = data.monthlyReview !== false;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, docPath);
    }

    if (!snapExists) {
      try {
        const createPayload: Record<string, unknown> = {
          uid: user.uid,
          email,
          displayName,
          authProvider: 'google',
          fortnightlyBrief: true,
          monthlyReview: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (photoURL) {
          createPayload.photoURL = photoURL;
        }
        await setDoc(ref, createPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      }

      // Forward new Google subscriber email to newsletter backend (non-blocking if offline)
      void syncSubscriberToServer(email, displayName, 'google').catch((err) => {
        console.warn('Background subscription sync skipped:', err);
      });
    } else {
      try {
        const updatePayload: Record<string, unknown> = {
          displayName,
          updatedAt: serverTimestamp(),
        };
        if (photoURL) {
          updatePayload.photoURL = photoURL;
        }
        await updateDoc(ref, updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    }

    return {
      uid: user.uid,
      email,
      displayName,
      photoURL: photoURL || undefined,
      authProvider: 'google',
      fortnightlyBrief,
      monthlyReview,
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        if (!user.email || !user.emailVerified) {
          setAuthError('Your Google account email must be verified to sign in.');
          setSubscriber(readStoredIndividualSubscriber());
          setAuthReady(true);
          return;
        }
        try {
          const profile = await syncGoogleProfileInFirestore(user);
          try {
            localStorage.removeItem(INDIVIDUAL_STORAGE_KEY);
          } catch {
            // Ignore
          }
          setSubscriber(profile);
        } catch (err) {
          console.error('Failed to load Google subscriber profile:', err);
          // Fallback to auth user fields if Firestore fails transiently
          setSubscriber({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || user.email.split('@')[0],
            photoURL: user.photoURL || undefined,
            authProvider: 'google',
            fortnightlyBrief: true,
            monthlyReview: true,
          });
        }
      } else {
        setSubscriber(readStoredIndividualSubscriber());
      }
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [syncGoogleProfileInFirestore]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        const profile = await syncGoogleProfileInFirestore(result.user);
        try {
          localStorage.removeItem(INDIVIDUAL_STORAGE_KEY);
        } catch {
          // Ignore
        }
        setSubscriber(profile);
        return true;
      }
      return false;
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
        return false;
      }
      if (code === 'auth/popup-blocked') {
        setAuthError('Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.');
        return false;
      }
      if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not yet authorized for Google Sign-In in Firebase Auth.');
        return false;
      }
      console.error('Google Sign-In error:', error);
      setAuthError('Could not complete Google Sign-In. Please try again or use individual email login.');
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, [syncGoogleProfileInFirestore]);

  const signInAsIndividual = useCallback(
    async (rawEmail: string, rawDisplayName?: string): Promise<boolean> => {
      const email = rawEmail.trim().toLowerCase().slice(0, 254);
      if (!email || !email.includes('@') || !email.includes('.')) {
        setAuthError('Please enter a valid work email address.');
        return false;
      }

      const displayName = (rawDisplayName || email.split('@')[0] || 'Subscriber')
        .trim()
        .slice(0, 120);

      setAuthLoading(true);
      setAuthError(null);
      try {
        await syncSubscriberToServer(email, displayName, 'individual');

        // Ensure Firebase user isn't mixed with an individual subscriber session
        if (auth.currentUser) {
          await firebaseSignOut(auth);
        }

        const profile: ActiveSubscriber = {
          uid: null,
          email,
          displayName,
          authProvider: 'individual',
          fortnightlyBrief: true,
          monthlyReview: true,
        };

        try {
          localStorage.setItem(INDIVIDUAL_STORAGE_KEY, JSON.stringify(profile));
        } catch {
          // Ignore storage write failures
        }
        setSubscriber(profile);
        return true;
      } catch (error) {
        console.error('Individual subscriber login error:', error);
        setAuthError('Could not complete individual sign-in. Please try again.');
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const updateDeliveryPreferences = useCallback(
    async (prefs: { fortnightlyBrief: boolean; monthlyReview: boolean }) => {
      if (!subscriber) return;

      if (subscriber.authProvider === 'google' && subscriber.uid) {
        const docPath = `subscribers/${subscriber.uid}`;
        const ref = doc(db, 'subscribers', subscriber.uid);
        try {
          await updateDoc(ref, {
            fortnightlyBrief: prefs.fortnightlyBrief,
            monthlyReview: prefs.monthlyReview,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, docPath);
        }
      } else {
        const updated: ActiveSubscriber = {
          ...subscriber,
          fortnightlyBrief: prefs.fortnightlyBrief,
          monthlyReview: prefs.monthlyReview,
        };
        try {
          localStorage.setItem(INDIVIDUAL_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore
        }
      }

      setSubscriber((prev) =>
        prev
          ? {
              ...prev,
              fortnightlyBrief: prefs.fortnightlyBrief,
              monthlyReview: prefs.monthlyReview,
            }
          : null
      );
    },
    [subscriber]
  );

  const signOut = useCallback(async () => {
    setAuthLoading(true);
    try {
      if (auth.currentUser) {
        await firebaseSignOut(auth);
      }
      try {
        localStorage.removeItem(INDIVIDUAL_STORAGE_KEY);
      } catch {
        // Ignore
      }
      setSubscriber(null);
      setAuthError(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        subscriber,
        authLoading,
        authError,
        clearAuthError,
        signInWithGoogle,
        signInAsIndividual,
        updateDeliveryPreferences,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
