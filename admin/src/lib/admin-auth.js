/**
 * admin-auth.js
 *
 * Uses the Spring Boot backend API (JWT) for admin authentication.
 *
 * Signup:  api.register(...)  → profile created via backend
 * Login:   api.login(email, password) → JWT token stored in localStorage
 * Logout:  removeToken()
 */

import { login, register, graphql, getToken, removeToken } from './api';

const ME_QUERY = `query { me { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue isSuperAdmin createdAt } }`;

// ─────────────────────────────────────────────
// Session helpers
// ─────────────────────────────────────────────

/** Returns the current admin profile (via me query), or null when no token. */
export const currentAdmin = async () => {
  if (!getToken()) return null;
  try {
    const data = await graphql(ME_QUERY);
    return data?.me ?? null;
  } catch {
    return null;
  }
};

/** Signs the current admin out. */
export const signOutAdmin = async () => {
  removeToken();
};

// ─────────────────────────────────────────────
// Sign-up
// ─────────────────────────────────────────────

/**
 * Create the admin account with email + password.
 * The backend creates the profile as role='administrator'.
 */
export const signUpAdmin = async ({ name, email, password, picture }) => {
  const normalEmail = email.trim().toLowerCase();
  const parts = name.trim().split(' ');
  const firstName = parts[0] || '';
  const lastName = parts.slice(1).join(' ') || '';

  try {
    await register({
      firstName,
      lastName,
      email: normalEmail,
      password,
      role: 'administrator',
      avatarUrl: picture || '',
    });

    // Verify via me query
    const data = await graphql(ME_QUERY);
    const profile = data?.me;

    if (!profile) {
      return { error: 'Signup completed but profile could not be loaded.' };
    }

    return { ok: true, user: profile };
  } catch (err) {
    const msg = (err?.message || '').toLowerCase();
    if (msg.includes('already') || msg.includes('exists')) {
      return { error: 'An account with this email already exists. Please sign in.' };
    }
    return { error: err?.message || 'Signup failed. Please try again.' };
  }
};

// ─────────────────────────────────────────────
// Sign-in
// ─────────────────────────────────────────────

/**
 * Sign in with email + password.
 * After a successful auth, checks the profile for role and status.
 */
export const signInAdmin = async (email, password) => {
  const normalEmail = email.trim().toLowerCase();

  try {
    await login(normalEmail, password);
  } catch (err) {
    const msg = (err?.message || '').toLowerCase();
    if (msg.includes('awaiting administrator approval') || msg.includes('awaiting approval')) {
      return { error: 'Your admin account is awaiting approval. Ask an existing administrator to approve it, or use the seeded account (admin@brcsa.org / Admin1234).' };
    }
    if (msg.includes('access has been removed') || msg.includes('not active')) {
      return { error: 'Your account access has been removed. Please contact the system administrator.' };
    }
    if (msg.includes('invalid') || msg.includes('credentials') || msg.includes('bad') || msg.includes('unauthor')) {
      return { error: 'Incorrect email or password.' };
    }
    return { error: err?.message || 'Sign in failed. Please try again.' };
  }

  // Fetch profile via GraphQL me query
  let profile;
  try {
    const data = await graphql(ME_QUERY);
    profile = data?.me;
  } catch (err) {
    removeToken();
    return { error: `Could not read profile: ${err?.message || 'Unknown error'}` };
  }

  if (!profile) {
    removeToken();
    return { error: 'No profile found for this account. Please sign up first.' };
  }

  if (!['administrator', 'moderator'].includes(profile.role)) {
    removeToken();
    return { error: 'This account does not have admin access.' };
  }

  if (profile.status === 'pending') {
    removeToken();
    return { error: 'Your moderator account is awaiting admin approval.' };
  }

  if (profile.status === 'rejected') {
    removeToken();
    return { error: 'Your account access has been removed.' };
  }

  return { account: profile };
};

// ─────────────────────────────────────────────
// Profile helper
// ─────────────────────────────────────────────

/** Fetch the profile for the currently signed-in admin/moderator. */
export const fetchCurrentProfile = async () => {
  if (!getToken()) return null;
  try {
    const data = await graphql(ME_QUERY);
    return data?.me ?? null;
  } catch {
    return null;
  }
};

/**
 * Returns true when the current user is a super admin.
 */
export const isSuperAdmin = async () => {
  const profile = await fetchCurrentProfile();
  return !!profile?.isSuperAdmin;
};
