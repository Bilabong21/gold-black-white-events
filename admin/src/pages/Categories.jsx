import React, { useEffect, useState } from 'react';
import { FolderKanban, Pencil, Plus, Trash2, Users, X } from 'lucide-react';
import { graphql } from '../lib/api';
import { currentAdmin, isSuperAdmin } from '../lib/admin-auth';
import { submitChangeRequest } from '../lib/change-requests';

const emptyCategory = { slug: '', name: '', fullName: '', description: '', provinces: '' };
const committeeLeaders = {
  synod: [['Rev. Thabo Nkosi', 'Chairperson'], ['Nomsa Dlamini', 'Secretary']],
  mca: [['Sibusiso Khumalo', 'Chairperson'], ['Bongani Mthembu', 'Secretary']],
  yca_ywca: [['Lerato Molefe', 'Chairperson'], ['Zanele Ncube', 'Secretary']],
  children_ministry: [['Precious Ncube', 'Coordinator'], ['Neo Mokoena', 'Secretary']],
};

const FETCH_QUERY = `query { churchGroups { id slug name fullName description provinces contactEmail branchId createdAt } }`;

/** Renders the category logo from the slug-based path, falling back to the FolderKanban icon. */
function CategoryLogo({ slug, name }) {
  const [failed, setFailed] = useState(false);
  if (failed || !slug) return <FolderKanban size={22} />;
  return <img src={`/logos/${slug}.svg`} alt={`${name} logo`} onError={() => setFailed(true)} />;
}

export default function Categories() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null);
  const [provinces, setProvinces] = useState('');
  const [leaders, setLeaders] = useState(null);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSuperAdminState, setIsSuperAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState('Administrator');

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await graphql(FETCH_QUERY);
      setItems(data?.churchGroups || []);
    } catch (err) {
      setFormError(err?.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    currentAdmin().then(async (user) => {
      if (!user) return;
      setAdminEmail(user.email || 'Administrator');
      const sa = await isSuperAdmin();
      setIsSuperAdmin(!!sa);
    });
  }, []);

  const openForm = category => {
    setForm(category ? { ...category } : { ...emptyCategory });
    setProvinces(category?.provinces || '');
    setFormError('');
  };

  const save = async () => {
    if (!form.name.trim()) { setFormError('Category name is required.'); return; }
    if (!form.slug.trim()) { setFormError('Category slug is required.'); return; }
    const input = {
      slug: form.slug.trim(),
      name: form.name.trim(),
      fullName: form.fullName?.trim() || '',
      description: form.description?.trim() || '',
      provinces: provinces.trim(),
    };
    if (!isSuperAdminState) {
      submitChangeRequest({ type: form.id ? 'Edit' : 'Create', item: { ...input, id: form.id }, requestedBy: adminEmail });
      setNotice('Your category change was sent to the admin for approval.'); setForm(null); return;
    }
    try {
      if (form.id) {
        await graphql(
          `mutation($id: ID!, $input: ChurchGroupInput!) { updateChurchGroup(id: $id, input: $input) { id slug name } }`,
          { id: form.id, input }
        );
      } else {
        await graphql(
          `mutation($input: ChurchGroupInput!) { createChurchGroup(input: $input) { id slug name } }`,
          { input }
        );
      }
      setForm(null);
      setNotice(form.id ? 'Category updated successfully.' : 'Category created successfully.');
      await fetchCategories();
    } catch (err) {
      setFormError(err?.message || 'Failed to save category.');
    }
  };

  const remove = async category => {
    if (!isSuperAdminState) { submitChangeRequest({ type: 'Remove', item: category, requestedBy: adminEmail }); setNotice('Your removal request was sent to the admin for approval.'); return; }
    try {
      await graphql(`mutation($id: ID!) { deleteChurchGroup(id: $id) }`, { id: category.id });
      setNotice('Category removed successfully.');
      await fetchCategories();
    } catch (err) {
      setFormError(err?.message || 'Failed to delete category.');
    }
  };

  return <>
    <div className="page-heading"><div><p className="eyebrow">ORGANISATION</p><h1>Church categories</h1><p>View the committee currently leading each church-wide ministry.</p></div><button className="primary-button" onClick={() => openForm()}><Plus size={17}/> {isSuperAdminState ? 'New category' : 'Request category'}</button></div>
    {!isSuperAdminState && <div className="access-note"><Users size={18}/><span>Administrators can view committee leaders. Any category change needs admin approval before it is applied.</span></div>}
    {notice && <div className="success-message">{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}
    {formError && !form && <div className="form-error">{formError}<button onClick={() => setFormError('')}><X size={16}/></button></div>}
    {loading ? (
      <div className="category-grid"><p>Loading categories…</p></div>
    ) : (
    <div className="category-grid">{items.map(category => <article className="category-card" key={category.id}><div className="category-emblem"><CategoryLogo slug={category.slug} name={category.name} /></div><span>CHURCH CATEGORY</span><h2>{category.name}</h2>{category.description && <p className="category-description">{category.description}</p>}<p>{category.provinces ? category.provinces.split(',').map(value => value.trim()).filter(Boolean).join(' · ') : 'No provinces assigned'}</p><footer><button onClick={() => setLeaders(category)}><Users size={15}/> Committee</button><button onClick={() => openForm(category)}><Pencil size={15}/> {isSuperAdminState ? 'Edit' : 'Request change'}</button><button className="delete-text" onClick={() => remove(category)}><Trash2 size={15}/> {isSuperAdminState ? 'Remove' : 'Request removal'}</button></footer></article>)}</div>
    )}
    {leaders && <div className="modal-backdrop"><div className="app-modal"><button className="modal-x" onClick={() => setLeaders(null)}><X size={20}/></button><div className="modal-icon"><Users size={21}/></div><h2>{leaders.name} committee</h2><p>The current committee leading this category.</p><div className="committee-list">{(committeeLeaders[leaders.slug] || [['Committee leader', 'Chairperson'], ['Committee secretary', 'Secretary']]).map(([name, role]) => <div key={role}><span>{name.split(' ').map(part => part[0]).join('').slice(0, 2)}</span><p><strong>{name}</strong><small>{role}</small></p></div>)}</div><div className="modal-actions"><button className="primary-button" onClick={() => setLeaders(null)}>Close</button></div></div></div>}
    {form && <div className="modal-backdrop"><div className="app-modal"><button className="modal-x" onClick={() => setForm(null)}><X size={20}/></button><div className="modal-icon"><FolderKanban size={21}/></div><h2>{form.id ? 'Edit category' : 'New category'}</h2><p>{isSuperAdminState ? 'Create or update a church-wide ministry.' : 'Your proposed change will be reviewed by the admin.'}</p><label>Slug (unique identifier)<input value={form.slug} onChange={event => setForm({ ...form, slug: event.target.value })} placeholder="e.g. synod" autoFocus /></label><label>Category name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Music Ministry" /></label><label>Full name<input value={form.fullName} onChange={event => setForm({ ...form, fullName: event.target.value })} placeholder="e.g. Music Ministry Association" /></label><label>Description<textarea value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Brief description of this category" rows={3} /></label><label>Provinces served<input value={provinces} onChange={event => setProvinces(event.target.value)} placeholder="Gauteng, Free State" /></label>{formError && <p className="form-error">{formError}</p>}<div className="modal-actions"><button className="outline-button" onClick={() => setForm(null)}>Cancel</button><button className="primary-button" onClick={save}>{isSuperAdminState ? 'Save category' : 'Send for approval'}</button></div></div></div>}
  </>;
}
