import React, { useEffect, useState } from 'react';
import { Check, Copy, Key, Mail, Plus, ShieldCheck, UserCog, X } from 'lucide-react';
import { graphql } from '../lib/api';

const FETCH_QUERY = `query { profiles { id userId firstName lastName email phone role status isSuperAdmin avatarUrl createdAt } }`;
const APPROVE_MUTATION = `mutation($id: ID!) { approveProfile(id: $id) { id status } }`;
const REJECT_MUTATION = `mutation($id: ID!) { rejectProfile(id: $id) { id status } }`;
const CREATE_ACCOUNT_MUTATION = `mutation($input: CreateAccountInput!) {
  createAccount(input: $input) {
    profile { id firstName lastName email role status }
    generatedPassword
    emailed
  }
}`;

const fullName = (profile) =>
  `${profile.firstName || ''} ${profile.lastName || ''}`.trim() || 'Account';

export default function Administrators() {
  const [accounts, setAccounts] = useState([]);
  const [pendingModerators, setPendingModerators] = useState([]);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('moderator');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [credentials, setCredentials] = useState(null); // { email, password, role, emailed }
  const [copied, setCopied] = useState('');

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await graphql(FETCH_QUERY);
      const all = data?.profiles || [];
      setAccounts(all.filter((p) => p.status === 'approved' && ['administrator', 'moderator'].includes(p.role)));
      setPendingModerators(all.filter((p) => p.status === 'pending' && p.role === 'moderator'));
    } catch (err) {
      setNotice(`Error: ${err?.message || 'Failed to load profiles.'}`);
    }
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  // Approve a pending moderator
  const approveModerator = async (profile) => {
    try {
      await graphql(APPROVE_MUTATION, { id: profile.id });
      setNotice(`${fullName(profile)} has been approved as a moderator.`);
      refresh();
    } catch (err) {
      setNotice(`Error: ${err?.message || 'Approval failed.'}`);
    }
  };

  // Reject a pending moderator
  const rejectModerator = async (profile) => {
    try {
      await graphql(REJECT_MUTATION, { id: profile.id });
      setNotice(`${fullName(profile)}'s request was rejected.`);
      refresh();
    } catch (err) {
      setNotice(`Error: ${err?.message || 'Rejection failed.'}`);
    }
  };

  // Admin creates an admin/moderator — the backend generates the password.
  const addAccount = async () => {
    const normalized = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalized)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter both first and last name.');
      return;
    }

    setCreating(true);
    setError('');
    try {
      const data = await graphql(CREATE_ACCOUNT_MUTATION, {
        input: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: normalized,
          role,
        },
      });
      const result = data?.createAccount;
      setOpen(false);
      setCredentials({
        email: result.profile.email,
        password: result.generatedPassword,
        role: result.profile.role,
        name: `${result.profile.firstName} ${result.profile.lastName}`.trim(),
        emailed: !!result.emailed,
      });
      setEmail(''); setFirstName(''); setLastName(''); setRole('moderator');
      refresh();
    } catch (err) {
      setError(err?.message || 'Failed to create the account.');
    }
    setCreating(false);
  };

  const copy = async (text, what) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      /* clipboard may be unavailable; user can still select the text */
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACCESS MANAGEMENT</p>
          <h1>Administrators &amp; Moderators</h1>
          <p>Add admins and moderators. The system generates a login password for each new account.</p>
        </div>
        <button className="primary-button" onClick={() => { setOpen(true); setError(''); }}>
          <Plus size={17} /> Add admin / moderator
        </button>
      </div>

      <div className="access-note">
        <ShieldCheck size={18} />
        <span>
          Accounts created here are active immediately. The generated password is
          shown once below — share it with the person so they can log in.
        </span>
      </div>

      {notice && (
        <div className="success-message">
          <Check size={17} />{notice}
          <button onClick={() => setNotice('')}><X size={16} /></button>
        </div>
      )}

      {/* ── Pending moderator approvals ── */}
      {pendingModerators.length > 0 && (
        <>
          <h2 style={{ margin: '1.5rem 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>
            Pending moderator requests
          </h2>
          <section className="request-list" style={{ marginBottom: '2rem' }}>
            {pendingModerators.map((profile) => (
              <article className="request-card" key={profile.id}>
                <div className="request-card-main">
                  <div className="event-mark">
                    {profile.avatarUrl
                      ? <img src={profile.avatarUrl} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                      : <UserCog size={21} />}
                  </div>
                  <div>
                    <div className="request-title">
                      <h2>{fullName(profile)}</h2>
                      <span className="status pending">Pending</span>
                    </div>
                    <div className="request-meta">
                      <span><Mail size={15} />{profile.email}</span>
                      <span>Signed up {new Date(profile.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="request-actions">
                  <button className="decline-button" onClick={() => rejectModerator(profile)}>
                    <X size={16} /> Reject
                  </button>
                  <button className="approve-button" onClick={() => approveModerator(profile)}>
                    <Check size={16} /> Approve
                  </button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {/* ── Active accounts ── */}
      <h2 style={{ margin: '1.5rem 0 0.75rem', fontSize: '1rem', fontWeight: 600 }}>
        Active accounts
      </h2>
      <section className="church-grid">
        {loading ? (
          <div className="empty-state"><p>Loading…</p></div>
        ) : accounts.length ? (
          accounts.map((account) => (
            <article className="church-card" key={account.id}>
              <div className="church-card-top">
                <div className="church-logo">
                  {account.avatarUrl
                    ? <img src={account.avatarUrl} alt="" />
                    : <UserCog size={22} />}
                </div>
                <div>
                  <span className="church-type">
                    {account.role === 'administrator' ? 'Administrator' : 'Moderator'}
                  </span>
                  <h2>{fullName(account)}</h2>
                </div>
              </div>
              <div className="church-location">
                <Mail size={17} />
                <span>{account.email}</span>
              </div>
              <footer>
                <span>
                  {account.role === 'administrator'
                    ? 'Full system access'
                    : 'Can manage requests and notifications'}
                </span>
              </footer>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <UserCog size={28} />
            <h2>No admins or moderators yet</h2>
            <p>Add an admin or moderator to share system management.</p>
          </div>
        )}
      </section>

      {/* ── Add admin/moderator modal ── */}
      {open && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setOpen(false)}><X size={20} /></button>
            <div className="modal-icon"><UserCog size={21} /></div>
            <h2>Add an admin or moderator</h2>
            <p>
              Enter the person's details. The system will generate a password
              they can use to log in — you will see it once and can share it with them.
            </p>
            <label>
              First name
              <input
                value={firstName}
                onChange={(e) => { setFirstName(e.target.value); setError(''); }}
                placeholder="First name"
                autoFocus
              />
            </label>
            <label>
              Last name
              <input
                value={lastName}
                onChange={(e) => { setLastName(e.target.value); setError(''); }}
                placeholder="Last name"
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                placeholder="person@example.com"
              />
            </label>
            <label>
              Role
              <select
                value={role}
                onChange={(e) => { setRole(e.target.value); setError(''); }}
                style={{ width: '100%', padding: '0.5rem', borderRadius: 8 }}
              >
                <option value="moderator">Moderator — manage requests and notifications</option>
                <option value="administrator">Administrator — full system access</option>
              </select>
            </label>
            {error && <p className="form-error">{error}</p>}
            <div className="modal-actions">
              <button className="outline-button" onClick={() => setOpen(false)}>Cancel</button>
              <button className="primary-button" onClick={addAccount} disabled={creating}>
                {creating ? 'Creating…' : 'Create account'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Generated credentials modal ── */}
      {credentials && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setCredentials(null)}><X size={20} /></button>
            <div className="modal-icon"><Key size={21} /></div>
            <h2>Account created</h2>
            <p>
              {credentials.name} can now log in with the details below.
              <strong> This password is shown only once</strong> — copy it and share it securely.
            </p>
            <label>
              Email
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input value={credentials.email} readOnly style={{ flex: 1 }} />
                <button className="outline-button" onClick={() => copy(credentials.email, 'email')}>
                  <Copy size={16} /> {copied === 'email' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </label>
            <label>
              Generated password
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  value={credentials.password}
                  readOnly
                  onFocus={(e) => e.target.select()}
                  style={{ flex: 1, fontFamily: 'monospace', fontWeight: 700 }}
                />
                <button className="outline-button" onClick={() => copy(credentials.password, 'password')}>
                  <Copy size={16} /> {copied === 'password' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </label>
            <p style={{ fontSize: '0.85rem', opacity: 0.75 }}>
              {credentials.emailed
                ? 'The credentials were also emailed to the new account holder.'
                : 'Email delivery is not configured on the server, so share the password with them directly.'}
              {' '}They should change it after signing in.
            </p>
            <div className="modal-actions">
              <button className="primary-button" onClick={() => setCredentials(null)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
