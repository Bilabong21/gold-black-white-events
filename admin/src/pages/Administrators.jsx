import React, { useEffect, useState } from 'react';
import { Check, Mail, Plus, ShieldCheck, UserCog, X } from 'lucide-react';

const KEY = 'local-app-data';
const read = () => { try { return JSON.parse(window.localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = value => window.localStorage.setItem(KEY, JSON.stringify(value));
const fullName = profile => `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Administrator';

export default function Administrators() {
  const [accounts, setAccounts] = useState([]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('administrator');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const refresh = () => setAccounts((read().profiles || []).filter(profile => ['administrator', 'moderator'].includes(profile.role)));
  useEffect(() => { refresh(); }, []);

  const add = () => {
    const normalized = email.trim().toLowerCase();
    const emailTerm = role === 'moderator' ? 'moderator' : 'admin';
    if (!normalized.includes(emailTerm)) { setError(`${role === 'moderator' ? 'Moderator' : 'Administrator'} email addresses must contain “${emailTerm}”.`); return; }
    if (!/^\S+@\S+\.\S+$/.test(normalized)) { setError('Enter a valid email address.'); return; }
    const [first_name = '', ...last] = name.trim().split(' ');
    const store = read();
    store.profiles = [...(store.profiles || []), { id: `${role}-${Date.now()}`, user_id: normalized.replace(/[^a-z0-9]+/g, '-'), first_name, last_name: last.join(' '), email: normalized, role, status: 'approved', created_at: new Date().toISOString() }];
    write(store); refresh(); setOpen(false); setEmail(''); setName(''); setRole('administrator'); setError(''); setNotice(`${role === 'moderator' ? 'Moderator' : 'Administrator'} added successfully.`);
  };

  return <>
    <div className="page-heading"><div><p className="eyebrow">ACCESS MANAGEMENT</p><h1>Administrators & moderators</h1><p>Super admins can add trusted administrators and moderators to manage church operations.</p></div><button className="primary-button" onClick={() => { setOpen(true); setError(''); }}><Plus size={17}/> Add account</button></div>
    <div className="access-note"><ShieldCheck size={18}/><span>Administrator emails must include “admin”; moderator emails must include “moderator”.</span></div>
    {notice && <div className="success-message"><Check size={17}/>{notice}<button onClick={() => setNotice('')}><X size={16}/></button></div>}
    <section className="church-grid">{accounts.length ? accounts.map(account => <article className="church-card" key={account.user_id}><div className="church-card-top"><div className="church-logo">{account.avatar_url ? <img src={account.avatar_url} alt=""/> : <UserCog size={22}/>}</div><div><span className="church-type">{account.is_super_admin ? 'Super administrator' : account.role}</span><h2>{fullName(account)}</h2></div></div><div className="church-location"><Mail size={17}/><span>{account.email || account.user_id}<b>{account.status === 'approved' ? 'Active access' : 'Awaiting approval'}</b></span></div><footer><span>{account.role === 'moderator' ? 'Moderator access' : 'Can manage requests & notifications'}</span></footer></article>) : <div className="empty-state"><UserCog size={28}/><h2>No additional accounts</h2><p>Add an administrator or moderator to share system management.</p></div>}</section>
    {open && <div className="modal-backdrop"><div className="app-modal"><button className="modal-x" onClick={() => setOpen(false)}><X size={20}/></button><div className="modal-icon"><UserCog size={21}/></div><h2>Add account</h2><p>The email must include the selected role name before this account can be created.</p><label>Account type<select value={role} onChange={event => { setRole(event.target.value); setError(''); }}><option value="administrator">Administrator</option><option value="moderator">Moderator</option></select></label><label>Full name<input value={name} onChange={event => setName(event.target.value)} placeholder="Full name" autoFocus/></label><label>{role === 'moderator' ? 'Moderator' : 'Administrator'} email<input type="email" value={email} onChange={event => { setEmail(event.target.value); setError(''); }} placeholder={role === 'moderator' ? 'name.moderator@example.org' : 'name.admin@example.org'}/></label>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button className="outline-button" onClick={() => setOpen(false)}>Cancel</button><button className="primary-button" onClick={add}>Add {role === 'moderator' ? 'moderator' : 'administrator'}</button></div></div></div>}
  </>;
}
