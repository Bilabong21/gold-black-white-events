const KEY = 'local-app-data';
const read = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = value => window.localStorage.setItem(KEY, JSON.stringify(value));
export const getPublicCategories = fallback => read().church_categories?.length ? read().church_categories : fallback;
export const syncPublicCategories = categories => { const store = read(); store.church_categories = categories; write(store); };
export const syncPublicBranches = churches => { const store = read(); store.branches = churches.map(church => ({ ...church, id: String(church.id) })); write(store); };
