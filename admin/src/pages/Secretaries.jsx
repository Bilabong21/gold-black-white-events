import React, { useEffect, useState } from 'react';
import { getPendingMembers, approveMember, rejectMember } from '../lib/category-data';

const Secretaries = () => {
  const [pending, setPending] = useState([]);

  useEffect(() => {
    setPending(getPendingMembers());
  }, []);

  const handleApprove = (id) => {
    approveMember(id);
    setPending(getPendingMembers());
  };

  const handleReject = (id) => {
    rejectMember(id);
    setPending(getPendingMembers());
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Secretary / Committee Requests</h2>
      {pending.length === 0 ? (
        <div className="p-4 rounded bg-muted">No pending requests.</div>
      ) : (
        <div className="space-y-3">
          {pending.map((p) => (
            <div key={p.id} className="p-4 rounded bg-card shadow-sm flex items-center justify-between">
              <div>
                <div className="font-semibold text-foreground">{p.name} — {p.position}</div>
                <div className="text-sm text-muted-foreground">Category: {p.group_id} • {p.email}</div>
              </div>
              <div className="space-x-2">
                <button onClick={() => handleApprove(p.id)} className="px-3 py-1 rounded bg-green-600 text-white shadow">Approve</button>
                <button onClick={() => handleReject(p.id)} className="px-3 py-1 rounded bg-red-50 text-red-700 border border-red-100">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Secretaries;
