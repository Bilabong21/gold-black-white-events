import React from 'react';

const Footer = () => (
  <footer className="mt-10 py-6 text-center text-sm text-muted-foreground">
    <div className="max-w-7xl mx-auto px-4">
      <div className="flex items-center justify-between">
        <div>© {new Date().getFullYear()} BRCSA</div>
        <div className="text-xs text-muted-foreground">Built with care — Admin Console</div>
      </div>
    </div>
  </footer>
);

export default Footer;
