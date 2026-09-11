import React from 'react';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <header className="bg-gradient-to-r from-gold-light to-gold py-4 shadow">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow">GB</div>
          <div className="text-lg font-semibold text-white">BRCSA Admin</div>
        </div>
        <nav className="space-x-6">
          <Link to="/" className="text-sm font-medium text-white/90 hover:underline">Dashboard</Link>
          <Link to="/categories" className="text-sm font-medium text-white/90 hover:underline">Categories</Link>
          <Link to="/secretaries" className="text-sm font-medium text-white/90 hover:underline">Secretaries</Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
