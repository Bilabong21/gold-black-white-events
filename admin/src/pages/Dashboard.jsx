import React, { useState, useCallback } from 'react';
import { ArrowUpRight, Building2, CalendarDays, CheckCircle2, ClipboardCheck, Layers, MessageSquareWarning, Users, UserSquare2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { graphql } from '../lib/api';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

const PENDING_EVENTS_QUERY     = `query { pendingEvents { id title eventDate location branchName contactPerson } }`;
const PENDING_SECRETARIES_QUERY = `query { profiles(role: "secretary", status: "pending") { id } }`;
const BRANCHES_QUERY            = `query { branches { id } }`;
const ACTIVE_SECRETARIES_QUERY  = `query { profiles(role: "secretary", status: "approved") { id } }`;
const PENDING_COMMITTEE_QUERY   = `query { committeeMembers(status: "pending") { id } }`;
const ALL_EVENTS_QUERY          = `query { events { id status } }`;
const ALL_COMMITTEE_QUERY       = `query { committeeMembers { id status } }`;
const ALL_COMPLAINTS_QUERY      = `query { complaints { id status } }`;
const GROUPS_QUERY              = `query { churchGroups { id } }`;

export default function Dashboard() {
  const [pendingEvents, setPendingEvents]           = useState([]);
  const [pendingSecretaryCount, setPendingSecretaryCount] = useState(0);
  const [pendingCommitteeCount, setPendingCommitteeCount] = useState(0);
  const [branchCount, setBranchCount]               = useState(0);
  const [activeSecretaryCount, setActiveSecretaryCount]   = useState(0);
  const [totalEvents, setTotalEvents]               = useState(0);
  const [approvedEvents, setApprovedEvents]         = useState(0);
  const [totalCommittee, setTotalCommittee]         = useState(0);
  const [approvedCommittee, setApprovedCommittee]   = useState(0);
  const [totalComplaints, setTotalComplaints]       = useState(0);
  const [openComplaints, setOpenComplaints]         = useState(0);
  const [resolvedComplaints, setResolvedComplaints] = useState(0);
  const [groupCount, setGroupCount]                 = useState(0);

  const fetchData = useCallback(async () => {
    await Promise.all([
      graphql(PENDING_EVENTS_QUERY).then(d => setPendingEvents(d?.pendingEvents || [])).catch(() => {}),
      graphql(PENDING_SECRETARIES_QUERY).then(d => setPendingSecretaryCount((d?.profiles || []).length)).catch(() => {}),
      graphql(PENDING_COMMITTEE_QUERY).then(d => setPendingCommitteeCount((d?.committeeMembers || []).length)).catch(() => {}),
      graphql(BRANCHES_QUERY).then(d => setBranchCount((d?.branches || []).length)).catch(() => {}),
      graphql(ACTIVE_SECRETARIES_QUERY).then(d => setActiveSecretaryCount((d?.profiles || []).length)).catch(() => {}),
      graphql(ALL_EVENTS_QUERY).then(d => {
        const events = d?.events || [];
        setTotalEvents(events.length);
        setApprovedEvents(events.filter(e => e.status === 'approved').length);
      }).catch(() => {}),
      graphql(ALL_COMMITTEE_QUERY).then(d => {
        const members = d?.committeeMembers || [];
        setTotalCommittee(members.length);
        setApprovedCommittee(members.filter(m => m.status === 'approved').length);
      }).catch(() => {}),
      graphql(ALL_COMPLAINTS_QUERY).then(d => {
        const complaints = d?.complaints || [];
        setTotalComplaints(complaints.length);
        setOpenComplaints(complaints.filter(c => c.status === 'open' || c.status === 'in_review').length);
        setResolvedComplaints(complaints.filter(c => c.status === 'resolved').length);
      }).catch(() => {}),
      graphql(GROUPS_QUERY).then(d => setGroupCount((d?.churchGroups || []).length)).catch(() => {}),
    ]);
  }, []);

  const { loading } = useAutoRefresh(fetchData);

  const totalPending = pendingEvents.length + pendingSecretaryCount + pendingCommitteeCount;

  return <>
    <div className="page-heading">
      <div>
        <p className="eyebrow">OVERVIEW</p>
        <h1>Dashboard</h1>
        <p>Here's what is happening across your church network.</p>
      </div>
      <Link className="primary-button" to="/requests">Review requests <ArrowUpRight size={17} /></Link>
    </div>

    <section className="stat-grid">
      <article className="stat-card gold-stat">
        <div className="stat-icon"><ClipboardCheck /></div>
        <div>
          <span>Pending approvals</span>
          <strong>{loading ? '…' : String(totalPending).padStart(2, '0')}</strong>
          <small>
            <b>{pendingEvents.length}</b> event{pendingEvents.length !== 1 ? 's' : ''},&nbsp;
            <b>{pendingSecretaryCount}</b> secretar{pendingSecretaryCount !== 1 ? 'ies' : 'y'},&nbsp;
            <b>{pendingCommitteeCount}</b> committee
          </small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon blue"><CalendarDays /></div>
        <div>
          <span>Pending events</span>
          <strong>{loading ? '…' : String(pendingEvents.length).padStart(2, '0')}</strong>
          <small>Awaiting your review</small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon green"><Building2 /></div>
        <div>
          <span>Church branches</span>
          <strong>{loading ? '…' : String(branchCount).padStart(2, '0')}</strong>
          <small>Registered branches</small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon purple"><Users /></div>
        <div>
          <span>Active secretaries</span>
          <strong>{loading ? '…' : String(activeSecretaryCount).padStart(2, '0')}</strong>
          <small><b>{pendingSecretaryCount}</b> awaiting verification</small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon blue"><CalendarDays /></div>
        <div>
          <span>Total events</span>
          <strong>{loading ? '…' : String(totalEvents).padStart(2, '0')}</strong>
          <small>
            <b>{approvedEvents}</b> published, <b>{pendingEvents.length}</b> pending
          </small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon" style={{ background: '#fbe7e5', color: '#b85950' }}><MessageSquareWarning /></div>
        <div>
          <span>Complaints</span>
          <strong>{loading ? '…' : String(totalComplaints).padStart(2, '0')}</strong>
          <small>
            <b>{openComplaints}</b> open, <b>{resolvedComplaints}</b> resolved
          </small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon green"><UserSquare2 /></div>
        <div>
          <span>Committee members</span>
          <strong>{loading ? '…' : String(totalCommittee).padStart(2, '0')}</strong>
          <small>
            <b>{approvedCommittee}</b> approved, <b>{pendingCommitteeCount}</b> pending
          </small>
        </div>
      </article>

      <article className="stat-card">
        <div className="stat-icon purple"><Layers /></div>
        <div>
          <span>Church groups</span>
          <strong>{loading ? '…' : String(groupCount).padStart(2, '0')}</strong>
          <small>Registered groups</small>
        </div>
      </article>
    </section>

    <section className="dashboard-grid">
      <article className="panel pending-panel" style={{ gridColumn: '1 / -1' }}>
        <div className="panel-heading">
          <div>
            <h2>Awaiting review</h2>
            <p>Requests requiring your attention</p>
          </div>
          <Link to="/requests">View all</Link>
        </div>

        {loading ? (
          <p style={{ padding: '1rem', color: '#888' }}>Loading…</p>
        ) : (
          <>
            {pendingEvents.length === 0 && pendingCommitteeCount === 0 && pendingSecretaryCount === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <CheckCircle2 size={24} />
                <p>All caught up — nothing pending right now.</p>
              </div>
            ) : null}

            {pendingEvents.slice(0, 5).map((event, index) => (
              <div className="mini-request" key={event.id}>
                <div className={`request-icon i${index % 3}`}><CalendarDays size={17} /></div>
                <div>
                  <strong>{event.title}</strong>
                  <span>{event.branchName ? `${event.branchName} · ` : ''}{event.eventDate}</span>
                </div>
                <Link to="/requests"><button>Review</button></Link>
              </div>
            ))}

            {pendingSecretaryCount > 0 && (
              <div className="mini-request">
                <div className="request-icon i1"><Users size={17} /></div>
                <div>
                  <strong>{pendingSecretaryCount} pending secretar{pendingSecretaryCount !== 1 ? 'ies' : 'y'}</strong>
                  <span>Waiting for account approval</span>
                </div>
                <Link to="/secretaries"><button>Review</button></Link>
              </div>
            )}

            {pendingCommitteeCount > 0 && (
              <div className="mini-request">
                <div className="request-icon i2"><ClipboardCheck size={17} /></div>
                <div>
                  <strong>{pendingCommitteeCount} pending committee member{pendingCommitteeCount !== 1 ? 's' : ''}</strong>
                  <span>Submitted by secretaries for your approval</span>
                </div>
                <Link to="/committee-members"><button>Review</button></Link>
              </div>
            )}
          </>
        )}
      </article>
    </section>
  </>;
}
