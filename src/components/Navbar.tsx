import { useState } from 'react';
import { Lock, Menu, Phone, X } from 'lucide-react';
import { COMPANY_PHONE_DISPLAY } from '../utils/whatsapp.ts';

interface NavbarProps {
  activeView: 'public' | 'services' | 'admin';
  onNavigateView: (view: 'public' | 'services' | 'admin', sectionId?: string) => void;
}

export function Navbar({ activeView, onNavigateView }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: 'public' | 'services' | 'admin', sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateView(view, sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-[#0A192F]/95 backdrop-blur-md border-b border-slate-800/80 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('public', 'top')}
          className="inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded cursor-pointer"
        >
          <span className="w-9 h-9 rounded-md bg-white p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src="/assets/aistudio/pngtree-letter-g-logo-png-image_4000891_88fbef89.png"
              alt="GC POWER SOLUTION logo"
              className="w-full h-full object-contain"
            />
          </span>
          <span>GC POWER SOLUTION</span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => handleNavClick('services')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'services'
                ? 'text-orange-400 border-orange-500'
                : 'border-transparent hover:text-white hover:border-orange-500'
            }`}
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('public', 'fleet')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-white hover:border-orange-500 transition-colors cursor-pointer"
          >
            Rental Fleet
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('public', 'enquiry-form')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-white hover:border-orange-500 transition-colors cursor-pointer"
          >
            Enquiry Form
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('public', 'contact')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-white hover:border-orange-500 transition-colors cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('admin')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeView === 'admin'
                ? 'text-orange-400 border-orange-500'
                : 'border-transparent hover:text-white hover:border-orange-500'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
            <span>Admin Panel</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={`tel:${COMPANY_PHONE_DISPLAY}`}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-[#0A192F] px-4 py-3 space-y-1">
          <button
            type="button"
            onClick={() => handleNavClick('services')}
            className={`block w-full text-left px-3 py-2.5 text-sm font-medium rounded-md ${
              activeView === 'services'
                ? 'text-orange-400 bg-slate-800/70'
                : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('public', 'fleet')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-md"
          >
            Rental Fleet
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('public', 'enquiry-form')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-md"
          >
            Enquiry Form
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('public', 'contact')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 rounded-md"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('admin')}
            className={`flex items-center gap-2 w-full text-left px-3 py-2.5 text-sm font-medium rounded-md ${
              activeView === 'admin'
                ? 'text-orange-400 bg-slate-800/70'
                : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Lock className="w-4 h-4 text-orange-400" aria-hidden="true" />
            <span>Admin Panel</span>
          </button>
          <a
            href={`tel:${COMPANY_PHONE_DISPLAY}`}
            className="mt-2 flex items-center justify-center gap-2 w-full px-4 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
          </a>
        </div>
      )}
    </header>
  );
}
