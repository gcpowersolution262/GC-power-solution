import { useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CompanyContactSection } from './components/CompanyContactSection.tsx';
import { EnquiryForm } from './components/EnquiryForm.tsx';
import { HeroAndShowcase } from './components/HeroAndShowcase.tsx';
import { Navbar } from './components/Navbar.tsx';
import { ServicesPage } from './components/ServicesPage.tsx';
import { WhatsAppFloat } from './components/WhatsAppFloat.tsx';
import type { RequirementType } from './types/enquiry.ts';

function getInitialView(): 'public' | 'services' | 'admin' {
  if (typeof window === 'undefined') return 'public';
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/admin' || path === '/staff' || hash === '#admin' || hash === '#staff') {
    return 'admin';
  }
  if (path === '/services' || hash === '#services') {
    return 'services';
  }
  return 'public';
}

export default function App() {
  const [activeView, setActiveView] = useState<'public' | 'services' | 'admin'>(getInitialView);
  const [selectedRequirement, setSelectedRequirement] = useState<RequirementType>(
    'Diesel Generator Rental'
  );

  const handleNavigateView = (view: 'public' | 'services' | 'admin', sectionId?: string) => {
    setActiveView(view);
    if (view === 'public' && sectionId) {
      requestAnimationFrame(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectRequirementAndScroll = (req: RequirementType) => {
    setSelectedRequirement(req);
    setActiveView('public');
    requestAnimationFrame(() => {
      document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activeView={activeView} onNavigateView={handleNavigateView} />

      {activeView === 'public' && (
        <main className="flex-1">
          <HeroAndShowcase onSelectRequirementAndScroll={handleSelectRequirementAndScroll} />
          <EnquiryForm
            selectedRequirement={selectedRequirement}
            onChangeRequirement={setSelectedRequirement}
          />
          <CompanyContactSection onOpenAdmin={() => handleNavigateView('admin')} />
        </main>
      )}

      {activeView === 'services' && (
        <ServicesPage
          onSelectRequirementAndGoToForm={handleSelectRequirementAndScroll}
          onOpenAdmin={() => handleNavigateView('admin')}
          onBackHome={() => handleNavigateView('public', 'enquiry-form')}
        />
      )}

      {activeView === 'admin' && (
        <div className="flex-1">
          <AdminDashboard onBackToPublic={() => handleNavigateView('public', 'top')} />
        </div>
      )}

      <WhatsAppFloat />
    </div>
  );
}
