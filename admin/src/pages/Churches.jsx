import React, { useEffect, useState } from 'react';
import { Building2, ImagePlus, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { syncPublicBranches } from '../lib/public-directory';

const sample = [
  { id: 1, name: 'Pretoria Central Reformed Church', type: 'Main church', address: '18 Paul Kruger Street, Pretoria Central', province: 'Gauteng', branches: 4, logo_url: '' },
  { id: 2, name: 'Bloemfontein Reformed Church', type: 'Main church', address: '42 Nelson Mandela Drive, Bloemfontein', province: 'Free State', branches: 2, logo_url: '' },
  { id: 3, name: 'Rustenburg Reformed Church', type: 'Branch', address: '6 Oliver Tambo Road, Rustenburg', province: 'North West', branches: 0, logo_url: '' },
  { id: 4, name: 'Kimberley Reformed Church', type: 'Main church', address: '11 Bultfontein Road, Kimberley', province: 'Northern Cape', branches: 3, logo_url: '' },
];
const blank = { name: '', type: 'Branch', address: '', province: 'Gauteng', branches: 0, logo_url: '' };

export default function Churches() {
  const [churches, setChurches] = useState(sample);
  const [form, setForm] = useState(null);
  const [formError, setFormError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => syncPublicBranches(churches), [churches]);

  const openForm = church => {
    setForm(church ? { ...church } : { ...blank });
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
    if (!form.name.trim() || !form.address.trim()) { setFormError('Branch name and address are required.'); return; }
    if (form.type === 'Branch' && !form.logo_url) { setFormError('A branch logo is required before the branch can be saved.'); return; }
    setChurches(current => form.id ? current.map(item => item.id === form.id ? form : item) : [{ ...form, id: Date.now() }, ...current]);
    setForm(null);
  };
  const shown = churches.filter(church => church.name.toLowerCase().includes(query.toLowerCase()) || church.province.toLowerCase().includes(query.toLowerCase()));

  return <>
    <div className="page-heading"><div><p className="eyebrow">CHURCH DIRECTORY</p><h1>Churches & branches</h1><p>Keep the church network, locations, and branch logos up to date.</p></div><button className="primary-button" onClick={() => openForm()}><Plus size={17}/> Add church or branch</button></div>
    <div className="directory-toolbar"><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search churches or provinces..."/><select><option>All provinces</option><option>Gauteng</option><option>Free State</option></select></div>
    <section className="church-grid">{shown.map(church => <article className="church-card" key={church.id}><div className="church-card-top"><div className="church-logo">{church.logo_url ? <img src={church.logo_url} alt={`${church.name} logo`} /> : <Building2 size={22}/>}</div><div><span className="church-type">{church.type}</span><h2>{church.name}</h2></div><button className="icon-button" onClick={() => openForm(church)}><Pencil size={16}/></button></div><div className="church-location"><MapPin size={17}/><span>{church.address}<b>{church.province}</b></span></div><footer><span>{church.type === 'Main church' ? `${church.branches} registered branches` : 'Church branch'}</span><button onClick={() => setChurches(current => current.filter(item => item.id !== church.id))}><Trash2 size={15}/> Delete</button></footer></article>)}</section>
    {form && <div className="modal-backdrop"><div className="app-modal church-modal"><button className="modal-x" onClick={() => setForm(null)}><X size={20}/></button><div className="modal-icon"><Building2 size={21}/></div><h2>{form.id ? 'Edit church' : 'Add church or branch'}</h2><p>Every branch needs its own logo. It will appear beside that branch’s events.</p><div className="form-grid"><label>Church or branch name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Sasolburg Reformed Church" autoFocus/></label><label>Church type<select value={form.type} onChange={event => setForm({ ...form, type: event.target.value })}><option>Main church</option><option>Branch</option></select></label><label className="full">Physical address<input value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} placeholder="Street number, street, suburb / town"/></label><label>Province<select value={form.province} onChange={event => setForm({ ...form, province: event.target.value })}>{['Gauteng','Free State','North West','Northern Cape','Western Cape','Eastern Cape','KwaZulu-Natal','Limpopo','Mpumalanga'].map(province => <option key={province}>{province}</option>)}</select></label>{form.type === 'Main church' && <label>Registered branches<input type="number" min="0" value={form.branches} onChange={event => setForm({ ...form, branches: Number(event.target.value) })}/></label>}<label className={form.type === 'Branch' ? 'full' : ''}>Branch logo {form.type === 'Branch' && <span className="required">Required</span>}<input type="file" accept="image/*" onChange={uploadLogo} required={form.type === 'Branch' && !form.logo_url}/>{form.logo_url ? <img className="category-logo-preview" src={form.logo_url} alt="Branch logo preview"/> : <span className="logo-upload-hint"><ImagePlus size={15}/> Upload the branch logo</span>}</label></div>{formError && <p className="form-error">{formError}</p>}<div className="modal-actions"><button className="outline-button" onClick={() => setForm(null)}>Cancel</button><button className="primary-button" onClick={save}>Save church</button></div></div></div>}
  </>;
}
