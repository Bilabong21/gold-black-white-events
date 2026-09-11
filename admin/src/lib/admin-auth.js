const APP_KEY = 'local-app-data';
const SESSION_KEY = 'admin-auth-session';
const read = () => { try { return JSON.parse(window.localStorage.getItem(APP_KEY) || '{}'); } catch { return {}; } };
const write = store => window.localStorage.setItem(APP_KEY, JSON.stringify(store));

const ensureSuperAdmin = () => {
  const store = read(); const email = 'super.admin@brcsa.org';
  if (!(store.profiles || []).some(profile => profile.email === email)) {
    store.profiles = [...(store.profiles || []), { id: 'super-admin', user_id: 'super-administrator', first_name: 'Super', last_name: 'Administrator', email, role: 'administrator', is_super_admin: true, status: 'approved', avatar_url: '', created_at: new Date().toISOString() }];
    write(store);
  }
};
export const currentAdmin = () => { try { return JSON.parse(window.localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } };
export const signOutAdmin = () => window.localStorage.removeItem(SESSION_KEY);
export const signInAdmin = email => {
  ensureSuperAdmin(); const normal = email.trim().toLowerCase();
  const account = (read().profiles || []).find(profile => profile.email?.toLowerCase() === normal && profile.role === 'administrator');
  if (!account) return { error: 'No administrator account was found for this email.' };
  if (account.status !== 'approved') return { error: 'Your administrator account is awaiting super-admin approval.' };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(account)); return { account };
};
export const signUpAdmin = ({ name, email, picture }) => {
  const normal = email.trim().toLowerCase(); if (!normal.includes('administrators')) return { error: 'Administrator email addresses must contain “administrators”.' };
  const store = read(); if ((store.profiles || []).some(profile => profile.email?.toLowerCase() === normal)) return { error: 'An account with this email already exists.' };
  const [first_name = '', ...last] = name.trim().split(' '); store.profiles = [...(store.profiles || []), { id: `admin-${Date.now()}`, user_id: normal.replace(/[^a-z0-9]+/g, '-'), first_name, last_name: last.join(' '), email: normal, role: 'administrator', status: 'pending', avatar_url: picture, created_at: new Date().toISOString() }]; write(store); return { ok: true };
};
