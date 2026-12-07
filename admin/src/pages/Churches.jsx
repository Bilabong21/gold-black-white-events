import React, { useEffect, useState } from 'react';
import { Building2, ImagePlus, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { graphql } from '../lib/api';

const blank = { name: '', city: '', address: '', province: 'Gauteng', nearestLandmark: '', logoUrl: '' };

const PROVINCES = ['Gauteng','Free State','North West','Northern Cape','Western Cape','Eastern Cape','KwaZulu-Natal','Limpopo','Mpumalanga'];

const BRANCHES_QUERY = `query { branches { id name city province address nearestLandmark logoUrl createdAt } }`;

export default function Churches() {
  const [churches, setChurches] = useState([]);
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState('');
  const [query, setQuery] = useState('');
  const [provinceFilter, setProvinceFilter] = useState('All provinces');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBranches = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await graphql(BRANCHES_QUERY);
      setChurches(data.branches || []);
    } catch (err) {
      setError(err.message || 'Failed to load branches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBranches(); }, []);

  const openForm = church => {
    setForm(church ? { ...church } : { ...blank });
    setFormError('');
  };

  const uploadLogo = event => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setForm(current => ({ ...current, logoUrl: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!form.name.trim() || !form.address.trim()) { setFormError('Branch name and address are required.'); return; }
    if (!form.logoUrl) { setFormError('A branch logo is required before the branch can be saved.'); return; }
    try {
      const input = {
        name: form.name.trim(),
        city: form.city.trim(),
        province: form.province,
        address: form.address.trim(),
        nearestLandmark: form.nearestLandmark.trim(),
        logoUrl: form.logoUrl,
      };
      if (form.id) {
        await graphql(
          `mutation($id: ID!, $input: BranchInput!) { updateBranch(id: $id, input: $input) { id name } }`,
          { id: String(form.id), input }
        );
      } else {
        await graphql(
          `mutation($input: BranchInput!) { createBranch(input: $input) { id name } }`,
          { input }
        );
      }
      setForm(null);
      await fetchBranches();
    } catch (err) {
      setFormError(err.message || 'Failed to save branch.');
    }
  };

  const remove = async church => {
    if (!window.confirm(`Delete "${church.name}"? This cannot be undone.`)) return;
    try {
      await graphql(`mutation($id: ID!) { deleteBranch(id: $id) }`, { id: String(church.id) });
      await fetchBranches();
    } catch (err) {
      setError(err.message || 'Failed to delete branch.');
    }
  };

  const shown = churches.filter(church =>
    church.name.toLowerCase().includes(query.toLowerCase()) ||
    church.province.toLowerCase().includes(query.toLowerCase()) ||
    (church.city || '').toLowerCase().includes(query.toLowerCase())
  ).filter(church => provinceFilter === 'All provinces' || church.province === provinceFilter);

  return <>
    <div className="page-heading"><div><p className="eyebrow">CHURCH DIRECTORY</p><h1>Churches & branches</h1><p>Keep the church network, locations, and branch logos up to date.</p></div><button className="primary-button" onClick={() => openForm()}><Plus size={17}/> Add church or branch</button></div>
    <div className="directory-toolbar"><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search churches or provinces..."/><select value={provinceFilter} onChange={event => setProvinceFilter(event.target.value)}><option>All provinces</option>{PROVINCES.map(province => <option key={province}>{province}</option>)}</select></div>
    {error && <p className="form-error" style={{ marginBottom: '1rem' }}>{error}</p>}
    <section className="church-grid">{loading ? <p>Loading branches…</p> : shown.map(church => <article className="church-card" key={church.id}><div className="church-card-top"><div className="church-logo">{church.logoUrl ? <img src={church.logoUrl} alt={`${church.name} logo`} /> : <Building2 size={22}/>}</div><div><span className="church-type">Branch</span><h2>{church.name}</h2></div><button className="icon-button" onClick={() => openForm(church)}><Pencil size={16}/></button></div><div className="church-location"><MapPin size={17}/><span>{church.address}{church.city ? `, ${church.city}` : ''}<b>{church.province}</b></span></div><footer><span>Church branch</span><button onClick={() => remove(church)}><Trash2 size={15}/> Delete</button></footer></article>)}</section>
    {form && <div className="modal-backdrop"><div className="app-modal church-modal"><button className="modal-x" onClick={() => setForm(null)}><X size={20}/></button><div className="modal-icon"><Building2 size={21}/></div><h2>{form.id ? 'Edit church' : 'Add church or branch'}</h2><p>Every branch needs its own logo. It will appear beside that branch's events.</p><div className="form-grid"><label>Church or branch name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Sasolburg Reformed Church" autoFocus/></label><label>City<input value={form.city} onChange={event => setForm({ ...form, city: event.target.value })} placeholder="e.g. Sasolburg"/></label><label className="full">Physical address<input value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} placeholder="Street number, street, suburb / town"/></label><label>Province<select value={form.province} onChange={event => setForm({ ...form, province: event.target.value })}>{PROVINCES.map(province => <option key={province}>{province}</option>)}</select></label><label>Nearest landmark<input value={form.nearestLandmark} onChange={event => setForm({ ...form, nearestLandmark: event.target.value })} placeholder="e.g. Near the Sasolburg Mall"/></label><label className="full">Branch logo <span className="required">Required</span><input type="file" accept="image/*" onChange={uploadLogo} required={!form.logoUrl}/>{form.logoUrl ? <img className="category-logo-preview" src={form.logoUrl} alt="Branch logo preview"/> : <span className="logo-upload-hint"><ImagePlus size={15}/> Upload the branch logo</span>}</label></div>{formError && <p className="form-error">{formError}</p>}<div className="modal-actions"><button className="outline-button" onClick={() => setForm(null)}>Cancel</button><button className="primary-button" onClick={save}>Save church</button></div></div></div>}
  </>;
}
