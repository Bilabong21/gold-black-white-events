import React, { useEffect, useState } from 'react';
import { Check, ClipboardCheck, X } from 'lucide-react';
import { getChangeRequests, reviewChangeRequest } from '../lib/change-requests';
import { applyCategoryChange } from '../lib/category-store';
import { isSuperAdmin } from '../lib/admin-auth';

export default function ChangeRequests() {
  const [items, setItems] = useState([]);
  const [notice, setNotice] = useState('');
  const [superAdmin, setSuperAdmin] = useState(false);

  const refresh = () => setItems(getChangeRequests());

  useEffect(() => {
    refresh();
    isSuperAdmin().then(setSuperAdmin);
  }, []);

  const review = (item, status) => {
    reviewChangeRequest(item.id, status);
    if (status === 'approved') applyCategoryChange(item.type, item.item);
    refresh();
    setNotice(status === 'approved' ? 'Change request approved and applied.' : 'Change request declined.');
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">GOVERNANCE</p>
          <h1>Change requests</h1>
          <p>Review category changes submitted by administrators before they are applied.</p>
        </div>
      </div>

      {notice && (
        <div className="success-message">
          <Check size={17} />{notice}
          <button onClick={() => setNotice('')}><X size={16} /></button>
        </div>
      )}

      <section className="request-list">
        {items.length ? items.map(item => (
          <article className="request-card" key={item.id}>
            <div className="request-card-main">
              <div className="event-mark"><ClipboardCheck size={21} /></div>
              <div>
                <div className="request-title">
                  <h2>{item.type} category request</h2>
                  <span className={`status ${item.status === 'pending' ? 'pending' : ''}`}>{item.status}</span>
                </div>
                <p>{item.item?.name || 'Category change'}</p>
                <div className="request-meta">
                  <span>Requested by {item.requestedBy}</span>
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            {superAdmin && item.status === 'pending' && (
              <div className="request-actions">
                <button className="decline-button" onClick={() => review(item, 'declined')}>
                  <X size={16} /> Decline
                </button>
                <button className="approve-button" onClick={() => review(item, 'approved')}>
                  <Check size={16} /> Approve
                </button>
              </div>
            )}
          </article>
        )) : (
          <div className="empty-state">
            <ClipboardCheck size={28} />
            <h2>No change requests</h2>
            <p>Administrator category changes will appear here.</p>
          </div>
        )}
      </section>
    </>
  );
}
