import { CATEGORIES } from './categories';
const KEY = 'admin-church-categories';
export const getAdminCategories = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || 'null') || CATEGORIES; } catch { return CATEGORIES; } };
export const applyCategoryChange = (type, item) => { const categories = getAdminCategories(); const next = type === 'Remove' ? categories.filter(category => category.id !== item.id) : type === 'Create' ? [{ ...item, id: item.id || `category-${Date.now()}` }, ...categories] : categories.map(category => category.id === item.id ? item : category); window.localStorage.setItem(KEY, JSON.stringify(next)); return next; };
