import React, { useState, useCallback } from 'react';
import { Check, Mail, Phone, UserRound, X } from 'lucide-react';
import { graphql } from '../lib/api';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

const FETCH_QUERY      = `query { profiles(role: "secretary", status: "pending") { id userId firstName lastName email phone role status avatarUrl secretaryScope secretaryScopeValue createdAt } }`;
const APPROVE_MUTATION = `mutation($id: ID!) { approveProfile(id: $id) { id status } }`;
const REJECT_MUTATION  = `mutation($id: ID!, $reason: String) { rejectProfile(id: $id, reason: $reason) { id status declineReason } }`;

export default function SecretaryRequests() {
  const [requests, setRequests] = useState([]);
  const [declining, setDeclining] = useState(null);
  const [reason, setReason]     = useState('');
  const [notice, setNotice]     = useState('');

  const fetchData = useCallback(async () => {
    const data = await graphql(FETCH_QUERY);
    const profiles = data?.profiles || [];
    setRequests(profiles.map(p => ({
      ...p,
      name: `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'New secretary',
    })));
  }, []);

  const { loading } = useAutoRefresh(fetchData);

  const approve = async (request) => {
    try {
      await graphql(APPROVE_MUTATION, { id: request.id });
      setNotice(`${request.name} has been approved as a secretary.`);
      fetchData();
    } catch (err) {
      setNotice(`Error: ${err?.message || 'Approval failed.'}`);
    }
  };

  const decline = async () => {
    if (!reason.trim()) return;
    try {
      await graphql(REJECT_MUTATION, { id: declining.id, reason: reason.trim() });
      setNotice('Request declined and the reason was saved.');
      setDeclining(null);
      setReason('');
      fetchData();
    } catch (err) {
      setNotice(`Error: ${err?.message || 'Rejection failed.'}`);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ACCESS MANAGEMENT</p>
          <h1>Secretary requests</h1>
          <p>Approve sign-up requests before secretaries can manage church content.</p>
        </div>
      </div>

      <div className="access-note">
        <UserRound size={18} />
        <span>New secretary accounts are kept pending until an administrator reviews their request.</span>
      </div>

      {notice && (
        <div className="success-message">
          <Check size={17} />
          {notice}
          <button onClick={() => setNotice('')}><X size={16} /></button>
        </div>
      )}

      <section className="request-list">
        {loading ? (
          <div className="empty-state"><p>Loading requests…</p></div>
        ) : requests.length ? (
          requests.map((request) => (
            <article className="request-card secretary-card" key={request.id}>
              <div className="request-card-main">
                <div className="event-mark">
                  {request.avatarUrl
                    ? <img src={request.avatarUrl} alt="" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                    : <UserRound size={21} />
                  }
                </div>
                <div>
                  <div className="request-title">
                    <h2>{request.name}</h2>
                    <span className="status pending">Awaiting approval</span>
                  </div>
                  <p>
                    Secretary for{' '}
                    <strong>{request.secretaryScope === 'branch' ? 'branch' : 'category'}</strong>
                    : {request.secretaryScopeValue || '—'}
                  </p>
                  <div className="request-meta">
                    <span><Mail size={15} />{request.email || 'Email not provided'}</span>
                    <span><Phone size={15} />{request.phone || 'Phone not provided'}</span>
                    <span>Applied {new Date(request.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="request-actions">
                <button className="decline-button" onClick={() => setDeclining(request)}>
                  <X size={16} /> Decline
                </button>
                <button className="approve-button" onClick={() => approve(request)}>
                  <Check size={16} /> Approve secretary
                </button>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <Check size={28} />
            <h2>No pending secretary requests</h2>
            <p>New secretary sign-ups will appear here for review.</p>
          </div>
        )}
      </section>

      {declining && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setDeclining(null)}><X size={20} /></button>
            <div className="modal-icon danger"><X size={21} /></div>
            <h2>Decline secretary request</h2>
            <p>Please add a reason for declining <strong>{declining.name}</strong>'s sign-up request.</p>
            <label>
              Reason for declining
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain what the applicant needs to correct or provide."
                autoFocus
              />
            </label>
            <div className="modal-actions">
              <button className="outline-button" onClick={() => setDeclining(null)}>Cancel</button>
              <button className="decline-button" onClick={decline}>Decline request</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
