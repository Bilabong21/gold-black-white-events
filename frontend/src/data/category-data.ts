import { CATEGORIES } from "@/data/categories";

export type CategoryMember = {
  id: string;
  group_id: string;
  name: string;
  email: string;
  position: string;
  branch: string;
  picture_url: string;
  status?: 'pending' | 'approved' | 'rejected';
};

export type CategoryEvent = {
  id: string;
  group_id: string;
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  location: string;
  contact_person: string;
  contact_email: string;
  contact_phone: string;
  flyer_url: string;
  status: string;
  created_by: string;
};

const STORAGE_KEY = "dummy-category-data";

type StoredData = {
  members: CategoryMember[];
  events: CategoryEvent[];
};

const initialMembers: CategoryMember[] = [
  {
    id: "member-1",
    group_id: "synod",
    name: "Samuel Nkosi",
    email: "samuel.nkosi@example.org",
    position: "Chairperson",
    branch: "Gauteng Branch",
    picture_url: "",
    status: 'approved',
  },
  {
    id: "member-2",
    group_id: "synod",
    name: "Linda Mokoena",
    email: "linda.mokoena@example.org",
    position: "Secretary",
    branch: "Gauteng Branch",
    picture_url: "",
    status: 'approved',
  },
  {
    id: "member-3",
    group_id: "children_ministry",
    name: "Mercy Dlamini",
    email: "mercy.dlamini@example.org",
    position: "Secretary",
    branch: "North West Branch",
    picture_url: "",
    status: 'approved',
  },
];

const initialEvents: CategoryEvent[] = [
  {
    id: "event-1",
    group_id: "synod",
    title: "Synod Prayer Gathering",
    description: "A time of corporate prayer for leadership and church unity.",
    event_date: "2026-09-10",
    event_time: "14:00",
    location: "Gauteng Conference Hall",
    contact_person: "Linda Mokoena",
    contact_email: "linda.mokoena@example.org",
    contact_phone: "0812345678",
    flyer_url: "",
    status: "Scheduled",
    created_by: "demo-user",
  },
  {
    id: "event-2",
    group_id: "children_ministry",
    title: "Kids Bible Club",
    description: "Weekly children ministry event for Bible study and crafts.",
    event_date: "2026-09-12",
    event_time: "09:00",
    location: "Children Ministry Room",
    contact_person: "Mercy Dlamini",
    contact_email: "mercy.dlamini@example.org",
    contact_phone: "0823456789",
    flyer_url: "",
    status: "Scheduled",
    created_by: "demo-user",
  },
];

const getStoredData = (): StoredData => {
  if (typeof window === "undefined") {
    return { members: initialMembers, events: initialEvents };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const startingData = { members: initialMembers, events: initialEvents };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(startingData));
      return startingData;
    }
    const parsed = JSON.parse(raw) as StoredData;
    return {
      members: parsed.members ?? initialMembers,
      events: parsed.events ?? initialEvents,
    };
  } catch {
    return { members: initialMembers, events: initialEvents };
  }
};

const saveStoredData = (data: StoredData) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const makeId = () => `local-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

export const getCategoryMembers = (categoryId: string) => {
  const store = getStoredData();
  return store.members.filter((member) => member.group_id === categoryId && (member.status || 'approved') === 'approved');
};

export const getCategoryEvents = (categoryId: string) => {
  const store = getStoredData();
  return store.events
    .filter((event) => event.group_id === categoryId)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));
};

export const addCategoryMember = async (member: Omit<CategoryMember, 'id'>) => {
  const store = getStoredData();
  const row = { id: makeId(), ...member, status: 'pending' };
  store.members = [...store.members, row];
  saveStoredData(store);
  return { data: row, error: null };
};

export const getPendingMembers = (categoryId?: string) => {
  const store = getStoredData();
  return store.members.filter((m) => m.status === 'pending' && (categoryId ? m.group_id === categoryId : true));
};

export const approveMember = (memberId: string) => {
  const store = getStoredData();
  store.members = store.members.map((m) => (m.id === memberId ? { ...m, status: 'approved' } : m));
  saveStoredData(store);
};

export const rejectMember = (memberId: string) => {
  const store = getStoredData();
  store.members = store.members.map((m) => (m.id === memberId ? { ...m, status: 'rejected' } : m));
  saveStoredData(store);
};

export const hasUpcomingEvents = (categoryId: string) => {
  const store = getStoredData();
  const today = new Date().toISOString().split('T')[0];
  return store.events.some((e) => e.group_id === categoryId && e.event_date >= today);
};

export const addCategoryEvent = async (event: Omit<CategoryEvent, 'id'>) => {
  const store = getStoredData();
  const row = { id: makeId(), ...event };
  store.events = [...store.events, row];
  saveStoredData(store);
  return { data: row, error: null };
};

export const getUpcomingCategoryEvents = (limit = 6) => {
  const store = getStoredData();
  const today = new Date().toISOString().split('T')[0];
  return store.events
    .filter((event) => event.event_date >= today)
    .sort((a, b) => a.event_date.localeCompare(b.event_date))
    .slice(0, limit);
};

export const getCategoryData = () => {
  const store = getStoredData();
  return store;
};
