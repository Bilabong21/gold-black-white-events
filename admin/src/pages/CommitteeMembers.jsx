import React, { useState, useCallback } from 'react';
import { Check, Mail, UserRound, X, Users, Building2, Briefcase } from 'lucide-react';
import { graphql } from '../lib/api';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

const PENDING_QUERY   = `query { committeeMembers(status: "pending")  { id groupId name email position branch pictureUrl status createdAt } }`;
const APPROVED_QUERY  = `query { committeeMembers(status: "approved") { id groupId name email position branch pictureUrl status createdAt } }`;
const REJECTED_QUERY  = `query { committeeMembers(status: "rejected") { id groupId name email position branch pictureUrl status createdAt } }`;

const APPROVE_MUTATION = `mutation($id: ID!) { approveCommitteeMember(id: $id) { id status } }`;
const REJECT_MUTATION  = `mutation($id: ID!) { rejectCommitteeMember(id: $id)  { id status } }`;
const DELETE_MUTATION  = `mutation($id: ID!) { deleteCommitteeMember(id: $id) }`;

const TABS = [
  { key: 'pending',  label: 'Pending',  query: PENDING_QUERY },
  { key: 'approved', label: 'Approved', query: APPROVED_QUERY },
  { key: 'rejected', label: 'Rejected', query: REJECTED_QUERY },
];

export default function CommitteeMembers() {
  const [tab, setTab]           = useState('pending');
  const [items, setItems]       = useState([]);
  const [counts, setCounts]     = useState({ pending: 0, approved: 0, rejected: 0 });
  const [notice, setNotice]     = useState('');
  const [rejecting, setRejecting] = useState(null);

  // Fetch the current tab's data + refresh all tab counts silently
  const fetchData = useCallback(async () => {
    const currentTab = TABS.find(t => t.key === tab);
    const data = await graphql(currentTab.query);
    const members = data?.committeeMembers || [];
    setItems(members);
    setCounts(prev => ({ ...prev, [tab]: members.length }));

    // Also refresh the other tab counts (silent, best effort)
    const others = TABS.filter(t => t.key !== tab);
    Promise.all(
      others.map(t => graphql(t.query).then(d => ({ key: t.key, count: (d?.committeeMembers || []).length })).catch(() => null))
    ).then(results => {
      setCounts(prev => {
        const next = { ...prev };
        results.forEach(r => { if (r) next[r.key] = r.count; });
        return next;
      });
    });
  }, [tab]);

  const { loading } = useAutoRefresh(fetchData, 8000, [tab]);

  const approve = async (member) => {
    try {
      await graphql(APPROVE_MUTATION, { id: member.id });
      setNotice(`${member.name} has been approved and is now visible on the public site.`);
      fetchData();
    } catch (e) {
      setNotice(`Error: ${e.message}`);
    }
  };

  const reject = async (member) => {
    try {
      await graphql(REJECT_MUTATION, { id: member.id });
      setNotice(`${member.name}'s submission has been rejected.`);
      setRejecting(null);
      fetchData();
    } catch (e) {
      setNotice(`Error: ${e.message}`);
    }
  };

  const remove = async (member) => {
    try {
      await graphql(DELETE_MUTATION, { id: member.id });
      setNotice(`${member.name} has been removed.`);
      fetchData();
    } catch (e) {
      setNotice(`Error: ${e.message}`);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">LEADERSHIP MANAGEMENT</p>
          <h1>Committee Members</h1>
          <p>Review and approve committee / leadership members submitted by church secretaries.</p>
        </div>
      </div>

      <div className="access-note">
        <Users size={18} />
        <span>
          Secretaries submit committee members for approval. Only <strong>approved</strong> members are shown on the public website.
        </span>
      </div>

      {notice && (
        <div className="success-message">
          <Check size={17} />
          {notice}
          <button onClick={() => setNotice('')}><X size={16} /></button>
        </div>
      )}

      {/* Tabs */}
      <div className="filter-row">
        <div className="tabs">
          {TABS.map(t => (
            <button
              key={t.key}
              className={tab === t.key ? 'selected' : ''}
              onClick={() => setTab(t.key)}
            >
              {t.label} <b>{counts[t.key] ?? 0}</b>
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <section className="request-list">
        {loading ? (
          <div className="empty-state"><p>Loading…</p></div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <Users size={28} />
            <h2>No {tab} submissions</h2>
            <p>
              {tab === 'pending'
                ? 'When a secretary submits a committee member, they will appear here for your review.'
                : `No committee members are currently ${tab}.`}
            </p>
          </div>
        ) : (
          items.map(member => (
            <article className="request-card secretary-card" key={member.id}>
              <div className="request-card-main">
                <div className="event-mark">
                  {member.pictureUrl
                    ? <img src={member.pictureUrl} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                    : <UserRound size={21} />
                  }
                </div>
                <div>
                  <div className="request-title">
                    <h2>{member.name}</h2>
                    <span className={`status ${member.status === 'pending' ? 'pending' : member.status === 'approved' ? 'approved' : 'declined'}`}>
                      {member.status}
                    </span>
                  </div>
                  <div className="request-meta" style={{ marginTop: 4 }}>
                    {member.position && <span><Briefcase size={14} /> {member.position}</span>}
                    {member.branch && <span><Building2 size={14} /> {member.branch}</span>}
                    {member.email && <span><Mail size={14} /> {member.email}</span>}
                    <span style={{ color: '#888' }}>Submitted {new Date(member.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="request-actions">
                {member.status === 'pending' && (
                  <>
                    <button className="decline-button" onClick={() => setRejecting(member)}><X size={16} /> Reject</button>
                    <button className="approve-button" onClick={() => approve(member)}><Check size={16} /> Approve</button>
                  </>
                )}
                {member.status === 'approved' && (
                  <button className="decline-button" onClick={() => remove(member)}><X size={16} /> Remove</button>
                )}
                {member.status === 'rejected' && (
                  <>
                    <button className="outline-button" onClick={() => approve(member)}><Check size={16} /> Approve instead</button>
                    <button className="decline-button" onClick={() => remove(member)}><X size={16} /> Delete</button>
                  </>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      {rejecting && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setRejecting(null)}><X size={20} /></button>
            <div className="modal-icon danger"><X size={21} /></div>
            <h2>Reject committee member</h2>
            <p>Are you sure you want to reject <strong>{rejecting.name}</strong>? They will not appear on the public site.</p>
            <div className="modal-actions">
              <button className="outline-button" onClick={() => setRejecting(null)}>Cancel</button>
              <button className="decline-button" onClick={() => reject(rejecting)}>Yes, reject</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
