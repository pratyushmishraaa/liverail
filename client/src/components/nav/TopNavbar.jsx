import { useState } from 'react';
import { NavBrand } from './NavBrand.jsx';
import { NavLinks } from './NavLinks.jsx';
import { NavMoreMenu } from './NavMoreMenu.jsx';
import { NavActions } from './NavActions.jsx';
import { MobileDrawer } from './MobileDrawer.jsx';

export function TopNavbar({ activeNav, onNav }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <NavBrand onHome={() => onNav('home')} />
        <div className="flex items-center gap-1">
          <NavLinks activeNav={activeNav} onNav={onNav} />
          <NavMoreMenu activeNav={activeNav} onNav={onNav} />
        </div>
        <NavActions
          onToggleMobile={() => setMobileOpen(!mobileOpen)}
          onAlerts={() => onNav('alerts')}
          onNav={onNav}
        />
      </div>
      <MobileDrawer
        open={mobileOpen}
        activeNav={activeNav}
        onNav={onNav}
        onClose={() => setMobileOpen(false)}
      />
    </header>
  );
}
