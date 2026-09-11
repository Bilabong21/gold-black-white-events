import React, { useEffect, useState } from 'react';
import { FolderKanban, ImagePlus, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { CATEGORIES } from '../lib/categories';
import { currentAdmin } from '../lib/admin-auth';
import { submitChangeRequest } from '../lib/change-requests';
import { getPublicCategories, syncPublicCategories } from '../lib/public-directory';

const emptyCategory = { name: '', provinces: [], logo_url: '' };
const committeeLeaders = {
  synod: [['Rev. Thabo Nkosi', 'Chairperson'], ['Nomsa Dlamini', 'Secretary']],
  mca: [['Sibusiso Khumalo', 'Chairperson'], ['Bongani Mthembu', 'Secretary']],
  yca_ywca: [['Lerato Molefe', 'Chairperson'], ['Zanele Ncube', 'Secretary']],
  children_ministry: [['Precious Ncube', 'Coordinator'], ['Neo Mokoena', 'Secretary']],
};

export default function Categories() {
  const [items, setItems] = useState(() => getPublicCategories(CATEGORIES));
  const [form, setForm] = useState(null);
  const [provinces, setProvinces] = useState('');
  const [leaders, setLeaders] = useState(null);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const isSuperAdmin = currentAdmin()?.is_super_admin;

  useEffect(() => { syncPublicCategories(items); }, [items]);

  const openForm = category => {
    setForm(category ? { ...category } : { ...emptyCategory });
    setProvinces(category?.provinces?.join(', ') || '');
    setFormError('');
  };
  const uploadLogo = event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setForm(current => ({ ...current, logo_url: String(reader.result) }));
    reader.readAsDataURL(file);
  };
  const save = () => {
    if (!form.name.trim()) { setFormError('Category name is required.'); return; }
    if (!form.logo_url) { setFormError('A category logo is required.'); return; }
    const category = { ...form, provinces: provinces.split(',').map(value => value.trim()).filter(Boolean) };
    if (!isSuperAdmin) {
      submitChangeRequest({ type: form.id ? 'Edit' : 'Create', item: category, requestedBy: currentAdmin()?.email || 'Administrator' });
      setNotice('Your category change was sent to the admin for approval.'); setForm(null); return;
    }
    setItems(current => form.id ? current.map(item => item.id === form.id ? category : item) : [{ ...category, id: `category-${Date.now()}` }, ...current]);
    setForm(null);
  };
  const remove = category => {
    if (!isSuperAdmin) { submitChangeRequest({ type: 'Remove', item: category, requestedBy: currentAdmin()?.email || 'Administrator' }); setNotice('Your removal request was sent to the admin for approval.'); return; }
    setItems(current => current.filter(item => item.id !== category.id));
  };

  return <>
    <div className="page-heading"><div><p className="eyebrow">ORGANISATION</p><h1>Church categories</h1><p>View the committee currently leading each church-wide ministry.</p></div><button className="primary-button" onClick={() => openForm()}><Plus size={17}/> {isSuperAdmin ? 'New category' : 'Request category'}</button></div>
    {!isSuperAdmin && <div className="access-note"><Users size={18}/><span>Administrators can view committee leaders. Any category change needs admin approval before it is applied.</span></div>}
    {notice && <div className="success-message">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}
    <div className="category-grid">{items.map(category => <article className="category-card" key={category.id}><div className="category-emblem">{category.logo_url ? <img src={category.logo_url} alt={`${category.name} logo`} /> : <FolderKanban size={22}/>}</div><span>CHURCH CATEGORY</span><h2>{category.name}</h2><p>{category.provinces?.length ? category.provinces.join(' · ') : 'No provinces assigned'}</p><footer><button onClick={() => setLeaders(category)}><Users size={15}/> Committee</button><button onClick={() => openForm(category)}><Pencil size={15}/> {isSuperAdmin ? 'Edit' : 'Request change'}</button><button className="delete-text" onClick={() => remove(category)}><Trash2 size={15}/> {isSuperAdmin ? 'Remove' : 'Request removal'}</button></footer></article>)}</div>
    {leaders && <div className="modal-backdrop"><div className="app-modal"><button className="modal-x" onClick={() => setLeaders(null)}><X size={20}/></button><div className="modal-icon"><Users size={21}/></div><h2>{leaders.name} committee</h2><p>The current committee leading this category.</p><div className="committee-list">{(committeeLeaders[leaders.id] || [['Committee leader', 'Chairperson'], ['Committee secretary', 'Secretary']]).map(([name, role]) => <div key={role}><span>{name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span><p><strong>{name}</strong><small>{role}</small></p></div>)}</div><div className="modal-actions"><button className="primary-button" onClick={() => setLeaders(null)}>Close</button></div></div></div>}
    {form && <div className="modal-backdrop"><div className="app-modal"><button className="modal-x" onClick={() => setForm(null)}><X size={20}/></button><div className="modal-icon"><FolderKanban size={21}/></div><h2>{form.id ? 'Edit category' : 'New category'}</h2><p>{isSuperAdmin ? 'Create or update a church-wide ministry.' : 'Your proposed change will be reviewed by the admin.'}</p><label>Category name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Music Ministry" autoFocus /></label><label>Provinces served<input value={provinces} onChange={event => setProvinces(event.target.value)} placeholder="Gauteng, Free State" /></label><label>Category logo <span className="required">Required</span><input type="file" accept="image/*" onChange={uploadLogo} required={!form.logo_url} />{form.logo_url ? <img className="category-logo-preview" src={form.logo_url} alt="Category logo preview" /> : <span className="logo-upload-hint"><ImagePlus size={15}/> Upload the category profile picture</span>}</label>{formError && <p className="form-error">{formError}</p>}<div className="modal-actions"><button className="outline-button" onClick={() => setForm(null)}>Cancel</button><button className="primary-button" onClick={save}>{isSuperAdmin ? 'Save category' : 'Send for approval'}</button></div></div></div>}
  </>;
}
