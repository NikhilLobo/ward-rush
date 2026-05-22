import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { initFirebase } from './firebase';

export type AuthUser = {
  uid: string;
  isAnonymous: boolean;
  displayName: string | null;
  photoURL: string | null;
  email: string | null;
};

export function toAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    isAnonymous: user.isAnonymous,
    displayName: user.displayName,
    photoURL: user.photoURL,
    email: user.email,
  };
}

export async function signInWithGoogle(): Promise<AuthUser | null> {
  const app = initFirebase();
  if (!app) return null;
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  try {
    const cred = await signInWithPopup(auth, provider);
    return toAuthUser(cred.user);
  } catch (e: unknown) {
    console.warn('Google sign-in failed:', e);
    return null;
  }
}

export async function signOut(): Promise<void> {
  const app = initFirebase();
  if (!app) return;
  const auth = getAuth(app);
  try {
    await firebaseSignOut(auth);
  } catch (e) {
    console.warn('Sign-out failed:', e);
  }
}

export function subscribeToAuth(cb: (user: AuthUser | null) => void): () => void {
  const app = initFirebase();
  if (!app) {
    cb(null);
    return () => {};
  }
  const auth = getAuth(app);
  return onAuthStateChanged(auth, (user) => {
    cb(user ? toAuthUser(user) : null);
  });
}
