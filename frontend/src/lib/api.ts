const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Token management
export function getToken(): string | null {
  return localStorage.getItem('brcsa-token');
}
export function setToken(token: string): void {
  localStorage.setItem('brcsa-token', token);
}
export function removeToken(): void {
  localStorage.removeItem('brcsa-token');
}

// Auth event bus — lets the AuthContext react to sign-in/sign-out
// happening anywhere in the app (e.g. the Login page) without a reload.
type AuthListener = (event: string, session: any) => void;
const authListeners: AuthListener[] = [];

function notifyAuthListeners(event: string, session: any) {
  authListeners.forEach((cb) => {
    try { cb(event, session); } catch { /* listener errors must not break others */ }
  });
}

// Helper for authenticated requests
async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as Record<string, string>) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return fetch(`${API_URL}${path}`, { ...options, headers });
}

// GraphQL helper
async function graphql(query: string, variables: Record<string, any> = {}): Promise<any> {
  const token = getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}/graphql`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(json.errors[0]?.message || 'GraphQL error');
  return json.data;
}

export const api = {
  // Auth
  auth: {
    signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      setToken(data.token);
      // Fetch the profile via GraphQL
      const profileData = await graphql('query { me { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue isSuperAdmin createdAt } }');
      const session = { user: { id: profileData.me.userId, email: data.email, ...profileData.me }, access_token: data.token };
      // Notify AuthContext (and any other listeners) that we have signed in
      notifyAuthListeners('SIGNED_IN', session);
      return { data: { user: session.user, session }, error: null };
    },
    signUp: async ({ email, password, options }: { email: string; password: string; options?: { data?: Record<string, any> } }) => {
      const body: Record<string, any> = { email, password };
      if (options?.data) {
        body.firstName = options.data.first_name || '';
        body.lastName = options.data.last_name || '';
        body.phone = options.data.phone || '';
        body.role = options.data.access_request || 'secretary';
        body.secretaryScope = options.data.secretary_scope || 'category';
        body.secretaryScopeValue = options.data.secretary_scope_value || '';
        body.avatarUrl = options.data.avatar_url || '';
      }
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setToken(data.token);
      const profileData = await graphql('query { me { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue isSuperAdmin createdAt } }');
      const user = { id: profileData.me.userId, email: data.email, ...profileData.me };
      notifyAuthListeners('SIGNED_IN', { user, access_token: data.token });
      return { data: { user }, error: null };
    },
    signOut: async () => { removeToken(); notifyAuthListeners('SIGNED_OUT', null); },
    getSession: async () => {
      const token = getToken();
      if (!token) return { data: { session: null } };
      try {
        const profileData = await graphql('query { me { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue isSuperAdmin createdAt } }');
        if (!profileData.me) return { data: { session: null } };
        return { data: { session: { user: { id: profileData.me.userId, email: profileData.me.email, ...profileData.me }, access_token: token } } };
      } catch { return { data: { session: null } }; }
    },
    onAuthStateChange: (callback: (event: string, session: any) => void) => {
      // Register the callback in the event bus so it is notified on every
      // sign-in and sign-out, not just on the initial mount.
      authListeners.push(callback);

      // Immediately fire once so the caller gets the current session state.
      api.auth.getSession().then(({ data: { session } }) => {
        callback(session ? 'SIGNED_IN' : 'SIGNED_OUT', session);
      });

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              const idx = authListeners.indexOf(callback);
              if (idx !== -1) authListeners.splice(idx, 1);
            },
          },
        },
      };
    },
  },
  // Data methods using GraphQL
  graphql,
  // Direct fetch helpers
  fetchBranches: async () => { const data = await graphql('query { branches { id name city province address nearestLandmark logoUrl createdAt } }'); return data.branches; },
  fetchChurchGroups: async () => { const data = await graphql('query { churchGroups { id slug name fullName description provinces contactEmail branchId createdAt } }'); return data.churchGroups; },
  fetchChurchGroupBySlug: async (slug: string) => { const data = await graphql('query($slug: String!) { churchGroupBySlug(slug: $slug) { id slug name fullName description provinces contactEmail branchId createdAt } }', { slug }); return data.churchGroupBySlug; },
  fetchEvents: async (status?: string) => { const data = await graphql(`query { events(${status ? `status: "${status}"` : ''}) { id groupId title description eventDate eventTime location flyerUrl contactPerson contactEmail contactPhone createdBy branchName branchLogoUrl status createdAt } }`); return data.events; },
  fetchEventsByGroup: async (groupId: string) => { const data = await graphql('query($groupId: String!) { events(groupId: $groupId) { id groupId title description eventDate eventTime location flyerUrl contactPerson contactEmail contactPhone createdBy branchName branchLogoUrl status createdAt } }', { groupId }); return data.events; },
  fetchCommitteeMembers: async (groupId: string) => { const data = await graphql('query($groupId: String!) { committeeMembers(groupId: $groupId) { id groupId name email position branch pictureUrl status createdAt } }', { groupId }); return data.committeeMembers; },
  fetchCommitteeMembersAll: async () => { const data = await graphql('query { committeeMembers(groupId: null, status: null) { id groupId name email position branch pictureUrl status createdAt } }'); return data.committeeMembers; },
  fetchChurchCalendar: async () => { const data = await graphql('query { churchCalendar { id title description startDate endDate eventTime location category pdfUrl pdfName createdAt } }'); return data.churchCalendar; },
  createEvent: async (input: Record<string, any>) => { const data = await graphql('mutation($input: EventInput!) { createEvent(input: $input) { id title eventDate eventTime location description contactPerson contactEmail contactPhone flyerUrl branchName branchLogoUrl status } }', { input }); return data.createEvent; },
  submitComplaint: async (input: Record<string, any>) => { const data = await graphql('mutation($input: ComplaintInput!) { submitComplaint(input: $input) { id fullName email phone subject category message status createdAt } }', { input }); return data.submitComplaint; },
};

export { graphql, apiFetch };
