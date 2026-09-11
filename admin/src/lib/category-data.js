const STORAGE_KEY = 'dummy-category-data';

const getStoredData = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { members: [], events: [] };
    return JSON.parse(raw);
  } catch (e) {
    return { members: [], events: [] };
  }
};

const saveStoredData = (data) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // noop
  }
};

export const getCategoryData = () => getStoredData();

export const getPendingMembers = (categoryId) => {
  const store = getStoredData();
  return store.members ? store.members.filter((m) => m.status === 'pending' && (categoryId ? m.group_id === categoryId : true)) : [];
};

export const approveMember = (memberId) => {
  const store = getStoredData();
  store.members = (store.members || []).map((m) => (m.id === memberId ? { ...m, status: 'approved' } : m));
  saveStoredData(store);
};

export const rejectMember = (memberId) => {
  const store = getStoredData();
  store.members = (store.members || []).map((m) => (m.id === memberId ? { ...m, status: 'rejected' } : m));
  saveStoredData(store);
};

export const getUpcomingCategoryEvents = (limit = 6) => {
  const store = getStoredData();
  const today = new Date().toISOString().split('T')[0];
  return (store.events || []).filter((event) => event.event_date >= today).sort((a, b) => a.event_date.localeCompare(b.event_date)).slice(0, limit);
};

export const hasUpcomingEvents = (categoryId) => {
  const store = getStoredData();
  const today = new Date().toISOString().split('T')[0];
  return (store.events || []).some((e) => e.group_id === categoryId && e.event_date >= today);
};
