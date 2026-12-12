import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import {
  BrandsWeServiceSection,
  EmergencyFaqSection,
} from './components/BrandsAndEmergencyFaq.tsx';
import { CompanyContactSection } from './components/CompanyContactSection.tsx';
import { ContactPage } from './components/ContactPage.tsx';
import { EnquiryForm } from './components/EnquiryForm.tsx';
import { EnquiryPage } from './components/EnquiryPage.tsx';
import { HeroAndShowcase } from './components/HeroAndShowcase.tsx';
import { HomepageFaqSection } from './components/HomepageFaqSection.tsx';
import { Navbar } from './components/Navbar.tsx';
import { QuickFinderAndTrust } from './components/QuickFinderAndTrust.tsx';
import { RentalFleetPage } from './components/RentalFleetPage.tsx';
import { ServicesPage } from './components/ServicesPage.tsx';
import { WhatsAppFloat } from './components/WhatsAppFloat.tsx';
import type { GeneratorCapacity, RequirementType } from './types/enquiry.ts';
import {
  applyDocumentSeo,
  getSeoForView,
  resolveViewFromLocation,
  type AppView,
} from './utils/seo.ts';

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'public';
  return resolveViewFromLocation(window.location.pathname, window.location.hash);
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>(getInitialView);
  const [selectedRequirement, setSelectedRequirement] = useState<RequirementType>(
    'Diesel Generator Rental'
  );
  const [selectedCapacity, setSelectedCapacity] = useState<GeneratorCapacity>('25 KVA');

  useEffect(() => {
    applyDocumentSeo(activeView);
  }, [activeView]);

  useEffect(() => {
    const handlePopState = () => {
      setActiveView(getInitialView());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const syncUrlForView = (view: AppView) => {
    if (typeof window === 'undefined') return;
    const targetPath = getSeoForView(view).path;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const handleNavigateView = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    syncUrlForView(view);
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
    syncUrlForView('public');
    requestAnimationFrame(() => {
      document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSelectRequirementToEnquiryPage = (req: RequirementType) => {
    setSelectedRequirement(req);
    handleNavigateView('enquiry');
  };

  const handleSelectRentalCapacityToEnquiryPage = (cap: GeneratorCapacity) => {
    setSelectedRequirement('Diesel Generator Rental');
    setSelectedCapacity(cap);
    handleNavigateView('enquiry');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activeView={activeView} onNavigateView={handleNavigateView} />

      {activeView === 'public' && (
        <main className="flex-1">
          <HeroAndShowcase onSelectRequirementAndScroll={handleSelectRequirementAndScroll} />
          <BrandsWeServiceSection
            onSelectRequirementAndScroll={handleSelectRequirementAndScroll}
          />
          <QuickFinderAndTrust onOpenDetailedForm={handleSelectRequirementAndScroll} />
          <EnquiryForm
            selectedRequirement={selectedRequirement}
            onChangeRequirement={setSelectedRequirement}
            selectedCapacity={selectedCapacity}
            onChangeCapacity={setSelectedCapacity}
          />
          <EmergencyFaqSection />
          <HomepageFaqSection />
          <CompanyContactSection onOpenAdmin={() => handleNavigateView('admin')} />
        </main>
      )}

      {activeView === 'services' && (
        <ServicesPage
          onSelectRequirementAndGoToForm={handleSelectRequirementToEnquiryPage}
          onOpenAdmin={() => handleNavigateView('admin')}
          onBackHome={() => handleNavigateView('public', 'top')}
        />
      )}

      {activeView === 'fleet' && (
        <RentalFleetPage
          onSelectRentalAndGoToForm={handleSelectRentalCapacityToEnquiryPage}
          onOpenAdmin={() => handleNavigateView('admin')}
          onBackHome={() => handleNavigateView('public', 'top')}
        />
      )}

      {activeView === 'enquiry' && (
        <EnquiryPage
          selectedRequirement={selectedRequirement}
          onChangeRequirement={setSelectedRequirement}
          selectedCapacity={selectedCapacity}
          onChangeCapacity={setSelectedCapacity}
          onOpenAdmin={() => handleNavigateView('admin')}
          onBackHome={() => handleNavigateView('public', 'top')}
        />
      )}

      {activeView === 'contact' && (
        <ContactPage
          onOpenEnquiry={() => handleNavigateView('enquiry')}
          onOpenAdmin={() => handleNavigateView('admin')}
          onBackHome={() => handleNavigateView('public', 'top')}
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
