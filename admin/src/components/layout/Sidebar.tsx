import { Building2, ChevronLeft, ClipboardCheck, FolderKanban, LayoutDashboard, Settings, ShieldCheck, UserRound, UsersRound, UserCog, ListChecks, MessageSquareWarning } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/requests', label: 'Event requests', icon: ClipboardCheck, badge: '4' },
  { to: '/secretaries', label: 'Secretary requests', icon: UsersRound },
  { to: '/administrators', label: 'Administrators', icon: UserCog },
  { to: '/change-requests', label: 'Change requests', icon: ListChecks },
  { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/churches', label: 'Churches & branches', icon: Building2 },
];

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`admin-sidebar ${open ? 'is-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><ShieldCheck size={24} /></div>
        <div><strong>BRCSA</strong><span>Administration</span></div>
        <button className="sidebar-close" onClick={onClose} aria-label="Close menu"><ChevronLeft size={20} /></button>
      </div>
      <div className="nav-label">MAIN MENU</div>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon, badge, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
            <Icon size={19} /><span>{label}</span>{badge && <em>{badge}</em>}
          </NavLink>
        ))}
      </nav>
      <div className="nav-label nav-bottom-label">ACCOUNT</div>
      <nav className="side-nav account-nav">
        <NavLink to="/profile" onClick={onClose} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><UserRound size={19} /><span>My profile</span></NavLink>
        <NavLink to="/settings" onClick={onClose} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><Settings size={19} /><span>Settings</span></NavLink>
      </nav>
      <div className="sidebar-user"><div className="avatar">AM</div><div><strong>Admin Mokoena</strong><span>System administrator</span></div></div>
    </aside>
  );
}
