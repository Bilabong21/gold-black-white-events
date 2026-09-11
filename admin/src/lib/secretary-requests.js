const APP_DATA_KEY = 'local-app-data';
const readStore = () => { try { return JSON.parse(window.localStorage.getItem(APP_DATA_KEY) || '{}'); } catch { return {}; } };
const writeStore = (store) => window.localStorage.setItem(APP_DATA_KEY, JSON.stringify(store));
export const getSecretaryRequests = () => (readStore().profiles || []).filter((profile) => profile.status === 'pending' && profile.role === 'secretary').map((profile) => ({ ...profile, name: `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'New secretary' }));
export const reviewSecretaryRequest = (userId, status, declineReason = '') => { const store = readStore(); store.profiles = (store.profiles || []).map((profile) => profile.user_id === userId ? { ...profile, status, decline_reason: declineReason, reviewed_at: new Date().toISOString() } : profile); writeStore(store); };
