// API client for the Spring Boot backend.
// Replaces the Supabase client — all requests go through fetch.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const TOKEN_KEY = 'brcsa-admin-token';

// ─────────────────────────────────────────────
// Token management
// ─────────────────────────────────────────────

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ─────────────────────────────────────────────
// GraphQL helper
// ─────────────────────────────────────────────

/**
 * Run a GraphQL query or mutation.
 * @param {string} query    GraphQL operation string (query or mutation)
 * @param {object} variables Optional variables object
 * @returns {Promise<object>} The data payload from the GraphQL response.
 */
export async function graphql(query, variables) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}/graphql`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables: variables || null }),
  });

  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error('Unexpected response from server. The backend may be offline.');
  }

  if (!res.ok) {
    const msg = body?.message || body?.error || `Request failed with status ${res.status}`;
    throw new Error(msg);
  }

  if (body.errors && body.errors.length) {
    throw new Error(body.errors[0]?.message || 'GraphQL operation failed.');
  }

  return body.data;
}

// ─────────────────────────────────────────────
// REST auth endpoints
// ─────────────────────────────────────────────

/**
 * Log in an admin/moderator account.
 * Stores the returned JWT token.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<object>} { token, expiresIn, email, role }
 */
export async function login(email, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error('Unexpected response from server. The backend may be offline.');
  }

  if (!res.ok) {
    const msg = body?.message || body?.error || 'Login failed.';
    throw new Error(msg);
  }

  if (body.token) setToken(body.token);
  return body;
}

/**
 * Register a new administrator account.
 * Stores the returned JWT token.
 * @param {object} input { firstName, lastName, email, password, phone, role, avatarUrl }
 * @returns {Promise<object>} { token, expiresIn, email, role }
 */
export async function register(input) {
  const payload = {
    firstName: input.firstName || '',
    lastName: input.lastName || '',
    email: input.email,
    password: input.password,
    phone: input.phone || '',
    role: input.role || 'administrator',
    avatarUrl: input.avatarUrl || '',
  };

  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error('Unexpected response from server. The backend may be offline.');
  }

  if (!res.ok) {
    const msg = body?.message || body?.error || 'Registration failed.';
    throw new Error(msg);
  }

  if (body.token) setToken(body.token);
  return body;
}

// ─────────────────────────────────────────────
// Convenience api object
// ─────────────────────────────────────────────

export const api = {
  API_URL,
  getToken,
  setToken,
  removeToken,
  graphql,
  login,
  register,
};

export default api;
