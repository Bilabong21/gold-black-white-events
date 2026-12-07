import React, { useState, useCallback } from 'react';
import { Check, Mail, MessageSquareWarning, X } from 'lucide-react';
import { graphql } from '../lib/api';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

const FETCH_QUERY    = `query { complaints { id fullName email phone subject category message status createdAt } }`;
const UPDATE_MUTATION = `mutation($id: ID!, $status: String!) { updateComplaintStatus(id: $id, status: $status) { id status } }`;

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [selected, setSelected]     = useState(null);
  const [notice, setNotice]         = useState('');

  const fetchData = useCallback(async () => {
    const data = await graphql(FETCH_QUERY);
    setComplaints(data?.complaints || []);
  }, []);

  const { loading } = useAutoRefresh(fetchData);

  const updateStatus = async (id, status) => {
    try {
      await graphql(UPDATE_MUTATION, { id, status });
      fetchData();
      setSelected(current => current?.id === id ? { ...current, status } : current);
      setNotice(status === 'resolved' ? 'Complaint marked as resolved.' : 'Complaint is now being reviewed.');
    } catch (e) {
      setNotice(`Error: ${e.message}`);
    }
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MEMBER SUPPORT</p>
          <h1>Complaints</h1>
          <p>Review and respond to complaints sent from the church community.</p>
        </div>
      </div>

      {notice && (
        <div className="success-message">
          <Check size={17} />{notice}
          <button onClick={() => setNotice('')}><X size={16} /></button>
        </div>
      )}

      <section className="request-list">
        {loading ? (
          <div className="empty-state"><p>Loading complaints…</p></div>
        ) : complaints.length ? (
          complaints.map(complaint => (
            <article className="request-card" key={complaint.id}>
              <div className="request-card-main">
                <div className="event-mark complaint-mark"><MessageSquareWarning size={21} /></div>
                <div>
                  <div className="request-title">
                    <h2>{complaint.subject || 'General complaint'}</h2>
                    <span className={`status ${complaint.status === 'open' ? 'pending' : ''}`}>{complaint.status || 'open'}</span>
                  </div>
                  <p>{complaint.fullName || 'Anonymous member'} · {complaint.category || 'General'}</p>
                  <div className="request-meta">
                    <span><Mail size={15} />{complaint.email || 'No email supplied'}</span>
                    <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="request-actions">
                <button className="outline-button" onClick={() => setSelected(complaint)}>View complaint</button>
                {complaint.status !== 'resolved' && (
                  <button className="approve-button" onClick={() => updateStatus(complaint.id, 'resolved')}><Check size={16} /> Resolve</button>
                )}
              </div>
            </article>
          ))
        ) : (
          <div className="empty-state">
            <MessageSquareWarning size={28} />
            <h2>No complaints yet</h2>
            <p>Complaints from the frontend will appear here.</p>
          </div>
        )}
      </section>

      {selected && (
        <div className="modal-backdrop">
          <div className="app-modal">
            <button className="modal-x" onClick={() => setSelected(null)}><X size={20} /></button>
            <div className="modal-icon"><MessageSquareWarning size={21} /></div>
            <h2>{selected.subject || 'General complaint'}</h2>
            <p>{selected.message || 'No complaint description was supplied.'}</p>
            <div className="complaint-details">
              <span><strong>From</strong>{selected.fullName || 'Anonymous member'}</span>
              <span><strong>Email</strong>{selected.email || 'Not supplied'}</span>
              <span><strong>Phone</strong>{selected.phone || 'Not supplied'}</span>
              <span><strong>Category</strong>{selected.category || 'General'}</span>
            </div>
            <div className="modal-actions">
              {selected.status !== 'resolved' && (
                <button className="approve-button" onClick={() => updateStatus(selected.id, 'resolved')}><Check size={16} /> Mark resolved</button>
              )}
              <button className="outline-button" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
