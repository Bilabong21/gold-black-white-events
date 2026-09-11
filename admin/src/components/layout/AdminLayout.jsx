import React, { useState } from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import Sidebar from './Sidebar';

const AdminLayout = ({ children }) => {
  const [open, setOpen] = useState(false);
  return <div className="admin-shell">
    <Sidebar open={open} onClose={() => setOpen(false)} />
    {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <div className="admin-content">
      <header className="topbar">
        <button className="menu-button" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={22} /></button>
        <div className="mobile-title">BRCSA <span>ADMIN</span></div>
        <div className="topbar-actions"><button aria-label="Search"><Search size={20} /></button><button className="notification" aria-label="Notifications"><Bell size={20} /><i /></button><div className="top-avatar">AM</div></div>
      </header>
      <main className="page-content">{children}</main>
    </div>
  </div>;
};
export default AdminLayout;
