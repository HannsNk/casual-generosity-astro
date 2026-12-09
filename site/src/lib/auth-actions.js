// The site's one sign-in flow — Google popup, or email + password with a
// create-account mode — shared by the nav's AuthWidget and the starter
// pack's signup ask so both stay identical.
import { auth, googleProvider } from './firebase.js';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from 'firebase/auth';

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);

// Firebase's built-in "verify your email address" message (free, sent by
// Firebase itself; wording/sender name live in Firebase console >
// Authentication > Templates). The link lands back on the profile page. The
// domain must be in Authentication > Settings > Authorized domains, which it
// already is because Google sign-in needs the same entry.
export const sendConfirmationEmail = (user) => sendEmailVerification(user, {
  url: new URL(`${import.meta.env.BASE_URL}profile.html`, window.location.origin).href,
});

// Email+password accounts are the only ones that need confirming: Google
// accounts arrive with emailVerified already true.
export const needsEmailConfirmation = (user) => Boolean(
  user && !user.emailVerified && user.providerData.some((p) => p.providerId === 'password'),
);

// mode: 'signin' | 'signup'
export const signInWithEmail = async (mode, email, password) => {
  if (mode !== 'signup') return signInWithEmailAndPassword(auth, email, password);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  // Best effort: the account exists either way, and the profile page offers
  // a resend, so a failed send must not surface as a failed sign-up.
  sendConfirmationEmail(cred.user).catch((err) => console.error('Confirmation email failed', err));
  return cred;
};

export const emailAuthErrorMessage = (code) => {
  switch (code) {
    case 'auth/invalid-email':
      return "That email doesn't look right.";
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account already exists for that email.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    default:
      return 'Something went wrong. Try again.';
  }
};
