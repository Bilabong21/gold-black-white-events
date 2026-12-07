import React, { useState, useCallback } from 'react';
import { CalendarDays, Check, Eye, MapPin, Mail, Phone, User, X } from 'lucide-react';
import { graphql } from '../lib/api';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

const FETCH_QUERY    = `query { pendingEvents { id groupId title description eventDate eventTime location flyerUrl contactPerson contactEmail contactPhone createdBy branchName branchLogoUrl status createdAt } }`;
const APPROVE_MUTATION = `mutation($id: ID!) { approveEvent(id: $id) { id title status } }`;
const REJECT_MUTATION  = `mutation($id: ID!, $reason: String) { rejectEvent(id: $id, reason: $reason) { id title status } }`;

export default function EventRequests() {
  const [requests, setRequests] = useState([]);
  const [declining, setDeclining] = useState(null);
  const [viewing, setViewing]     = useState(null);  // "Details" modal
  const [reason, setReason]     = useState('');
  const [message, setMessage]   = useState('');

  const fetchData = useCallback(async () => {
    const data = await graphql(FETCH_QUERY);
    setRequests(data?.pendingEvents || []);
  }, []);

  const { loading } = useAutoRefresh(fetchData);

  const approve = async (id) => {
    try {
      await graphql(APPROVE_MUTATION, { id });
      setMessage('Event approved and published successfully.');
      fetchData();
    } catch (e) {
      setMessage(`Error: ${e.message}`);
    }
  };

  const decline = async () => {
    if (!reason.trim()) return;
    try {
      await graphql(REJECT_MUTATION, { id: declining.id, reason: reason.trim() });
      setMessage('Request declined. The secretary will receive your reason.');
      setDeclining(null);
      setReason('');
      fetchData();
    } catch (e) {
      setMessage(`Error: ${e.message}`);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">EVENT MANAGEMENT</p>
          <h1>Event requests</h1>
          <p>Review and approve events submitted by church secretaries.</p>
        </div>
      </div>

      {message && (
        <div className="success-message">
          <Check size={17} /> {message}
          <button onClick={() => setMessage('')}><X size={16} /></button>
        </div>
      )}

      <div className="filter-row">
        <div className="tabs">
          <button className="selected">Pending <b>{requests.length}</b></button>
        </div>
      </div>

      <section className="request-list">
        {loading ? (
          <div className="empty-state"><p>Loading requests…</p></div>
        ) : requests.length ? (
          requests.map(r => (
            <article className="request-card" key={r.id}>
              <div className="request-card-main">
                <div className="event-mark"><CalendarDays size={21} /></div>
                <div>
                  <div className="request-title">
                    <h2>{r.title}</h2>
                    <span className="status pending">Pending</span>
                  </div>
                  <p>{r.branchName || ''}</p>
                  <div className="request-meta">
                    <span><CalendarDays size={15} />{r.eventDate}</span>
                    <span><MapPin size={15} />{r.location || ''}</span>
                    <span>Submitted by {r.contactPerson || r.createdBy || 'Secretary'}</span>
                  </div>
                  <span className="category-tag">{r.branchName || ''}</span>
                  {r.flyerUrl && (
                    <img src={r.flyerUrl} alt={`${r.title} flyer`} style={{ maxWidth: 200, marginTop: 12, borderRadius: 8 }} />
                  )}
                </div>
              </div>
              <div className="request-actions">
                <button className="outline-button" onClick={() => setViewing(r)}><Eye size={16} /> Details</button>
                <button className="decline-button" onClick={() => setDeclining(r)}><X size={16} /> Decline</button>
                <button className="approve-button" onClick={() => approve(r.id)}><Check size={16} /> Approve</button>
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <Check size={28} />
            <h2>All caught up</h2>
            <p>There are no event requests awaiting your review.</p>
          </div>
        )}
      </section>

      {/* ── Event details modal ── */}
      {viewing && (
        <div className="modal-backdrop">
          <div className="app-modal" style={{ maxWidth: 520 }}>
            <button className="modal-x" onClick={() => setViewing(null)}><X size={20} /></button>
            <div className="modal-icon"><CalendarDays size={21} /></div>
            <h2>{viewing.title}</h2>
            {viewing.flyerUrl && (
              <img src={viewing.flyerUrl} alt="Event flyer"
                style={{ width: '100%', borderRadius: 8, marginBottom: 12, objectFit: 'cover', maxHeight: 200 }} />
            )}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', marginBottom: 12 }}>
              <tbody>
                {[
                  ['Date', viewing.eventDate],
                  ['Time', viewing.eventTime],
                  ['Location', viewing.location],
                  ['Description', viewing.description],
                  ['Branch', viewing.branchName],
                ].filter(([, v]) => v).map(([label, value]) => (
                  <tr key={label}>
                    <td style={{ fontWeight: 600, paddingRight: 12, paddingTop: 4, verticalAlign: 'top', whiteSpace: 'nowrap' }}>{label}</td>
                    <td style={{ paddingTop: 4 }}>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(viewing.contactPerson || viewing.contactEmail || viewing.contactPhone) && (
              <div style={{ background: 'var(--card, #1a1a1a)', borderRadius: 8, padding: '10px 14px', fontSize: '0.85rem' }}>
                <strong>Contact</strong>
                {viewing.contactPerson && <p style={{ margin: '4px 0 0' }}><User size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />{viewing.contactPerson}</p>}
                {viewing.contactEmail && <p style={{ margin: '4px 0 0' }}><Mail size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />{viewing.contactEmail}</p>}
                {viewing.contactPhone && <p style={{ margin: '4px 0 0' }}><Phone size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />{viewing.contactPhone}</p>}
              </div>
            )}
            <div className="modal-actions" style={{ marginTop: 16 }}>
              <button className="decline-button" onClick={() => { setViewing(null); setDeclining(viewing); }}><X size={16} /> Decline</button>
              <button className="approve-button" onClick={() => { approve(viewing.id); setViewing(null); }}><Check size={16} /> Approve</button>
            </div>
          </div>
        </div>
      )}

      {declining && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setDeclining(null)}><X size={20} /></button>
            <div className="modal-icon danger"><X size={21} /></div>
            <h2>Decline event request</h2>
            <p>You are declining <strong>{declining.title}</strong>. Please give the secretary a clear reason.</p>
            <label>Reason for declining
              <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. The venue details need to be confirmed before this event can be published." autoFocus />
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
