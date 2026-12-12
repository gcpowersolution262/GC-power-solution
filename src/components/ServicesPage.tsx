import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MessageCircle, Phone } from 'lucide-react';
import {
  GENERATOR_CAPACITIES,
  type RequirementType,
} from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';
import { CompanyContactSection } from './CompanyContactSection.tsx';

interface ServicesPageProps {
  onSelectRequirementAndGoToForm: (req: RequirementType) => void;
  onOpenAdmin: () => void;
  onBackHome: () => void;
}

type ServiceCategory = 'All' | 'Rental & Sales' | 'Service & AMC' | 'Installation & Testing';

interface ServiceItem {
  code: string;
  category: Exclude<ServiceCategory, 'All'>;
  requirement: RequirementType;
  range: string;
  summary: string;
  deliverables: string[];
}

const SERVICE_CATALOG: ServiceItem[] = [
  {
    code: '01',
    category: 'Rental & Sales',
    requirement: 'Diesel Generator Rental',
    range: '5 KVA – 62.5 KVA',
    summary:
      'Acoustic silent and open DG sets for daily, weekly, monthly, or yearly deployment across Bangalore with optional operator and fuel packages.',
    deliverables: [
      'CPCB-compliant silent canopies',
      'With or without operator & diesel',
      'Site delivery, cabling & commissioning',
    ],
  },
  {
    code: '02',
    category: 'Service & AMC',
    requirement: 'Diesel Generator Service & Repair',
    range: '5 KVA – 1500 KVA',
    summary:
      'Diesel Generator Maintenance, B-Check, C-Check, top and major Overhauling, alternator repair, and AMF panel servicing for 5 KVA, 500 KVA, 1000 KVA, 1250 KVA, up to 1500 KVA DG sets all over Bangalore.',
    deliverables: [
      'Scheduled A-Check, B-Check & C-Check servicing',
      'Engine top & major Overhauling up to 1500 KVA',
      'Alternator rewinding & AVR calibration',
    ],
  },
  {
    code: '03',
    category: 'Service & AMC',
    requirement: 'Annual Maintenance Contract (AMC)',
    range: '5 KVA – 1500 KVA',
    summary:
      'Structured Annual Maintenance Contracts (AMC) for 5 KVA, 500 KVA, 1000 KVA, 1250 KVA, up to 1500 KVA DG sets all over Bangalore with priority breakdown support.',
    deliverables: [
      'B-Check & C-Check preventive oil/filter logs',
      'Priority emergency breakdown SLA in Bangalore',
      'Comprehensive & non-comprehensive AMC plans',
    ],
  },
  {
    code: '04',
    category: 'Installation & Testing',
    requirement: 'DG Installation & Commissioning',
    range: '5 KVA – 1500 KVA',
    summary:
      'End-to-end mechanical and electrical installation across Bangalore including concrete foundation, exhaust piping, earthing, and AMF synchronization.',
    deliverables: [
      'Exhaust chimney & acoustic ducting',
      'Dual body & neutral copper earthing',
      'Changeover & AMF panel integration',
    ],
  },
  {
    code: '05',
    category: 'Installation & Testing',
    requirement: 'DG Shifting & Transportation',
    range: '5 KVA – 1500 KVA',
    summary:
      'Safe crane rigging, hydraulic lifting, insured transport, and re-commissioning when relocating 5 KVA to 1500 KVA generator sets across Bangalore and Karnataka.',
    deliverables: [
      'Site survey & rigging clearance',
      'Disconnect, transport & re-leveling',
      'Post-shift test run & load verification',
    ],
  },
  {
    code: '06',
    category: 'Installation & Testing',
    requirement: 'DG Load Testing',
    range: '5 KVA – 1500 KVA',
    summary:
      'Controlled resistive load bank testing for 5 KVA to 1500 KVA DG sets across Bangalore to eliminate wet-stacking, verify rated output, and certify standby readiness.',
    deliverables: [
      'Step-load 25% to 100% profiling',
      'Voltage, frequency & thermal logging',
      'Detailed health & performance report',
    ],
  },
  {
    code: '07',
    category: 'Service & AMC',
    requirement: 'DG Spare Parts Supply',
    range: '5 KVA – 1500 KVA',
    summary:
      'Genuine OEM oil/fuel/air filters for B-Check and C-Check servicing, V-belts, AVR boards, battery chargers, coolant hoses, and digital AMF controllers.',
    deliverables: [
      'Kirloskar, Cummins & Perkins spares',
      'B-Check & C-Check filter kits up to 1500 KVA',
      'Lubricants, coolants & starter batteries',
    ],
  },
  {
    code: '08',
    category: 'Service & AMC',
    requirement: 'Emergency Breakdown Service',
    range: '24/7 Bangalore',
    summary:
      'Rapid field technician dispatch all over Bangalore for sudden power failures, starting faults, low oil pressure trips, and alternator failures up to 1500 KVA.',
    deliverables: [
      'Fast on-site fault diagnostics across Bangalore',
      'Temporary standby rental backup option',
      'Urgent battery, starter & fuel line recovery',
    ],
  },
  {
    code: '09',
    category: 'Rental & Sales',
    requirement: 'DG Set Sales & Purchase',
    range: '5 KVA – 1500 KVA',
    summary:
      'Supply of certified silent diesel generator sets and transparent evaluation for purchasing surplus or used commercial units across Bangalore.',
    deliverables: [
      'Load-tested & inspected units',
      'Fair valuation for used DG buyback',
      'Commissioning & AMC support',
    ],
  },
];

const SERVICED_KVA_RATINGS = GENERATOR_CAPACITIES.filter((c) => c !== 'Other');

const SUPPORTED_GENERATOR_MAKES = [
  'Kirloskar (KOEL)',
  'Cummins',
  'Mahindra Powerol',
  'Ashok Leyland',
  'Tata Motors (Tata DG)',
  'Cooper Corporation',
  'Perkins',
  'Caterpillar (CAT)',
  'Greaves Cotton',
  'Eicher Engines',
  'Baudouin',
  'Volvo Penta',
  'MTU',
  'Stamford / Leroy-Somer (Alternators)',
  'Honda & Birla Ecogen (Portable Petrol Generators)',
] as const;

const CATEGORIES: ServiceCategory[] = [
  'All',
  'Rental & Sales',
  'Service & AMC',
  'Installation & Testing',
];

export function ServicesPage({
  onSelectRequirementAndGoToForm,
  onOpenAdmin,
  onBackHome,
}: ServicesPageProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('All');

  const visibleServices =
    activeCategory === 'All'
      ? SERVICE_CATALOG
      : SERVICE_CATALOG.filter((item) => item.category === activeCategory);

  return (
    <div className="flex-1 bg-slate-50">
      {/* Compact Services Page Header */}
      <section className="bg-[#0A192F] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 mb-2">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="inline-flex items-center gap-1.5 text-orange-400 hover:text-orange-300 font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Home</span>
                </button>
                <span className="text-slate-600">/</span>
                <span className="text-slate-200">Services List</span>
              </div>
              <h1
                style={{ textWrap: 'balance' }}
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.08]"
              >
                5 KVA to 1500 KVA Diesel Generator Service, Overhauling &amp; AMC
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                We provide Diesel Generator Maintenance, B-Check, C-Check, Overhauling, load
                testing, and Annual Maintenance Contracts (AMC) for 5 KVA, 500 KVA, 1000 KVA,
                1250 KVA, up to 1500 KVA DG sets all over Bangalore, plus 5 KVA to 62.5 KVA silent
                generator rentals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 rounded-md transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-orange-400" aria-hidden="true" />
                <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
              </a>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 9-Service List (Immediately Visible Above the Fold) */}
      <section className="py-10 sm:py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
                Service Directory ({visibleServices.length})
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select any service from the list below to open its enquiry form directly.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter service list by category"
              className="flex flex-wrap gap-2"
            >
              {CATEGORIES.map((category) => {
                const isSelected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveCategory(category)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#0A192F] text-white border-[#0A192F]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleServices.map((service) => (
              <article
                key={service.requirement}
                className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-orange-600">
                      {service.code} &middot; {service.category}
                    </span>
                    <span className="font-mono-tabular font-medium text-slate-600">
                      {service.range}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0A192F]">
                    {service.requirement}
                  </h3>

                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{service.summary}</p>

                  <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-700">
                    {service.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-orange-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndGoToForm(service.requirement)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0A192F] hover:bg-orange-600 rounded-md transition-colors cursor-pointer"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Brands & KVA Range */}
      <section className="py-12 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              Supported Generator Makes
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Our service engineers carry diagnostic tooling and OEM-grade spares for all major
              Indian and global diesel, alternator, and portable petrol generator brands.
            </p>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUPPORTED_GENERATOR_MAKES.map((make, idx) => (
                <div
                  key={make}
                  className={`px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm font-semibold text-[#0A192F] ${
                    idx >= SUPPORTED_GENERATOR_MAKES.length - 2 ? 'sm:col-span-2' : ''
                  }`}
                >
                  {make}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              Serviced KVA Ratings (5 KVA to 1500 KVA)
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Diesel Generator Maintenance, B-Check, C-Check, Overhauling, load testing, and Annual
              Maintenance Contracts (AMC) for 5 KVA, 500 KVA, 1000 KVA, 1250 KVA, up to 1500 KVA DG
              sets all over Bangalore (silent rental fleet 5 KVA – 62.5 KVA).
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {SERVICED_KVA_RATINGS.map((cap) => (
                <span
                  key={cap}
                  className="font-mono-tabular text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5"
                >
                  {cap}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CompanyContactSection onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
