const KEY = 'admin-change-requests';
const read = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = value => window.localStorage.setItem(KEY, JSON.stringify(value));
export const getChangeRequests = () => read();
export const submitChangeRequest = ({ type, item, requestedBy }) => { const requests = read(); requests.unshift({ id: `change-${Date.now()}`, type, item, requestedBy, status: 'pending', created_at: new Date().toISOString() }); write(requests); };
export const reviewChangeRequest = (id, status) => { const requests = read().map(request => request.id === id ? { ...request, status, reviewed_at: new Date().toISOString() } : request); write(requests); return requests.find(request => request.id === id); };
