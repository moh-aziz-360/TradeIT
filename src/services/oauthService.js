import { signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { auth, googleProvider, githubProvider, isConfigured } from './firebase';
import { generateId, getStorageJSON } from '../utils/helpers';

const NOT_CONFIGURED_MSG =
  'Firebase is not configured. Add your Firebase credentials to .env.local.';

/**
 * Find existing local user by email or uid, or create a new one after role is chosen.
 */
export const findOrCreateOAuthUser = ({ uid, email, name, photoURL, provider, role }) => {
  const users = getStorageJSON(localStorage, 'users', []);

  // Check by firebase uid first (returning user), then by email
  let user = users.find((u) => u.uid === uid) || users.find((u) => u.email === email);

  if (user) {
    // Sync latest name/photo from OAuth provider
    user.name = name || user.name;
    user.photoURL = photoURL || user.photoURL;
    user.uid = uid;
    localStorage.setItem('users', JSON.stringify(users));
  } else {
    // New OAuth user — role is required
    if (!role) return null; // Caller must ask for role first

    user = {
      id: generateId(),
      uid,
      name: name || email.split('@')[0],
      email,
      photoURL: photoURL || null,
      role,
      provider,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
  }

  return user;
};

/**
 * Check if an OAuth email is already registered locally (so we know if role-pick is needed).
 */
export const oauthUserExists = (email) => {
  const users = getStorageJSON(localStorage, 'users', []);
  return users.some((u) => u.email === email);
};

/**
 * Sign in with Google popup. Returns { firebaseUser } on success.
 */
export const signInWithGoogle = async () => {
  if (!isConfigured) throw new Error(NOT_CONFIGURED_MSG);
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
};

/**
 * Sign in with GitHub popup. Returns { firebaseUser } on success.
 */
export const signInWithGithub = async () => {
  if (!isConfigured) throw new Error(NOT_CONFIGURED_MSG);
  const result = await signInWithPopup(auth, githubProvider);
  return result.user;
};

/**
 * Sign out from Firebase (called alongside Redux logout for OAuth users).
 */
export const firebaseLogout = async () => {
  if (isConfigured && auth) {
    try { await firebaseSignOut(auth); } catch (_) { /* ignore */ }
  }
};

/**
 * Generate a session token for the local user (mirrors authService.js pattern).
 */
export const generateToken = (userId) =>
  btoa(`${userId}:${Date.now()}:${Math.random().toString(36)}`);
