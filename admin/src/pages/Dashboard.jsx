import React from 'react';
import { ArrowUpRight, Building2, CalendarDays, CheckCircle2, ClipboardCheck, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const activities = [
  ['Youth Revival 2026', 'New event request from Pretoria Central', '12 min ago', 'event'],
  ['Grace Reformed Church', 'Branch details were updated', '1 hr ago', 'church'],
  ['MCA Gauteng', 'Category administrator was approved', '3 hrs ago', 'approved'],
  ['Women’s Fellowship', 'New event request from Bloemfontein', 'Yesterday', 'event'],
];

export default function Dashboard() {
  return <>
    <div className="page-heading"><div><p className="eyebrow">OVERVIEW</p><h1>Good morning, Admin</h1><p>Here’s what is happening across your church network today.</p></div><Link className="primary-button" to="/requests">Review requests <ArrowUpRight size={17} /></Link></div>
    <section className="stat-grid">
      <article className="stat-card gold-stat"><div className="stat-icon"><ClipboardCheck /></div><div><span>Pending approvals</span><strong>04</strong><small><b>2</b> since yesterday</small></div></article>
      <article className="stat-card"><div className="stat-icon blue"><CalendarDays /></div><div><span>Upcoming events</span><strong>28</strong><small><b>12%</b> more than last month</small></div></article>
      <article className="stat-card"><div className="stat-icon green"><Building2 /></div><div><span>Church branches</span><strong>46</strong><small>Across <b>4 provinces</b></small></div></article>
      <article className="stat-card"><div className="stat-icon purple"><Users /></div><div><span>Active secretaries</span><strong>19</strong><small><b>3</b> awaiting verification</small></div></article>
    </section>
    <section className="dashboard-grid">
      <article className="panel event-overview"><div className="panel-heading"><div><h2>Events overview</h2><p>Monthly event activity</p></div><select aria-label="Period"><option>Last 6 months</option></select></div><div className="chart"><div className="chart-y"><span>24</span><span>16</span><span>08</span><span>00</span></div><div className="bars">{[38, 52, 43, 75, 60, 94].map((height, i) => <div key={i}><i style={{ height: `${height}%` }} /><span>{['Mar','Apr','May','Jun','Jul','Aug'][i]}</span></div>)}</div></div><div className="chart-key"><span><i /> Events submitted</span><span><i className="soft" /> Approved events</span></div></article>
      <article className="panel pending-panel"><div className="panel-heading"><div><h2>Awaiting review</h2><p>Requests requiring your attention</p></div><Link to="/requests">View all</Link></div>{['Youth Revival 2026', 'Women’s Prayer Conference', 'MCA Leadership Camp'].map((item, index) => <div className="mini-request" key={item}><div className={`request-icon i${index}`}><CalendarDays size={17} /></div><div><strong>{item}</strong><span>{['Pretoria Central · 24 Aug','Bloemfontein · 30 Aug','Rustenburg · 05 Sep'][index]}</span></div><button>Review</button></div>)}</article>
    </section>
    <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates across the system</p></div><button className="text-button">View activity</button></div><div className="activity-list">{activities.map(([title, text, time, type]) => <div className="activity" key={title}><div className={`activity-dot ${type}`}>{type === 'approved' ? <CheckCircle2 size={16} /> : type === 'church' ? <Building2 size={16} /> : <CalendarDays size={16} />}</div><div><strong>{title}</strong><span>{text}</span></div><time>{time}</time></div>)}</div></section>
  </>;
}
