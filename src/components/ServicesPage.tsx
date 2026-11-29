import { useState } from 'react';
import { ArrowRight, Check, MessageCircle, Phone } from 'lucide-react';
import {
  GENERATOR_CAPACITIES,
  GENERATOR_MAKES,
  type RequirementType,
} from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';
import { CompanyContactSection } from './CompanyContactSection.tsx';

interface ServicesPageProps {
  onSelectRequirementAndGoToForm: (req: RequirementType) => void;
  onOpenAdmin: () => void;
  onBackHome: () => void;
}

interface ServiceItem {
  code: string;
  requirement: RequirementType;
  range: string;
  summary: string;
  deliverables: string[];
}

const SERVICE_CATALOG: ServiceItem[] = [
  {
    code: '01',
    requirement: 'Diesel Generator Rental',
    range: '5 KVA – 62 KVA',
    summary:
      'Acoustic silent and open DG sets for daily, weekly, monthly, or yearly deployment with optional operator and fuel packages.',
    deliverables: [
      'CPCB-compliant silent canopies',
      'With or without operator & diesel',
      'Site delivery, cabling & commissioning',
    ],
  },
  {
    code: '02',
    requirement: 'Diesel Generator Service & Repair',
    range: '5 KVA – 500 KVA',
    summary:
      'Complete engine, alternator, battery, fuel system, cooling system, and AMF control panel servicing and fault repair.',
    deliverables: [
      'A / B / C scheduled preventive checks',
      'Engine top & major overhauling',
      'Alternator rewinding & AVR calibration',
    ],
  },
  {
    code: '03',
    requirement: 'Annual Maintenance Contract (AMC)',
    range: '5 KVA – 500 KVA',
    summary:
      'Structured monthly, bi-monthly, quarterly, or half-yearly preventive contracts for single or multi-DG industrial plants.',
    deliverables: [
      'Scheduled inspection & oil/filter logs',
      'Priority emergency breakdown SLA',
      'Comprehensive & non-comprehensive plans',
    ],
  },
  {
    code: '04',
    requirement: 'DG Installation & Commissioning',
    range: '5 KVA – 500 KVA',
    summary:
      'End-to-end mechanical and electrical installation including concrete foundation, exhaust piping, earthing, and AMF synchronization.',
    deliverables: [
      'Exhaust chimney & acoustic ducting',
      'Dual body & neutral copper earthing',
      'Changeover & AMF panel integration',
    ],
  },
  {
    code: '05',
    requirement: 'DG Shifting & Transportation',
    range: '5 KVA – 500 KVA',
    summary:
      'Safe crane rigging, hydraulic lifting, insured transport, and re-commissioning when relocating generator sets between sites.',
    deliverables: [
      'Site survey & rigging clearance',
      'Disconnect, transport & re-leveling',
      'Post-shift test run & load verification',
    ],
  },
  {
    code: '06',
    requirement: 'DG Load Testing',
    range: '5 KVA – 500 KVA',
    summary:
      'Controlled resistive load bank testing to eliminate wet-stacking, verify rated KVA output, and certify standby readiness.',
    deliverables: [
      'Step-load 25% to 100% profiling',
      'Voltage, frequency & thermal logging',
      'Detailed health & performance report',
    ],
  },
  {
    code: '07',
    requirement: 'DG Spare Parts Supply',
    range: 'All Major OEMs',
    summary:
      'Genuine OEM oil/fuel/air filters, V-belts, AVR boards, battery chargers, coolant hoses, and digital AMF controllers.',
    deliverables: [
      'Kirloskar, Cummins & Perkins spares',
      'AMF controllers & changeover relays',
      'Lubricants, coolants & starter batteries',
    ],
  },
  {
    code: '08',
    requirement: 'Emergency Breakdown Service',
    range: '24/7 Dispatch',
    summary:
      'Rapid field technician response for sudden power failures, starting faults, low oil pressure trips, and alternator failures.',
    deliverables: [
      'Fast on-site fault diagnostics',
      'Temporary standby rental backup option',
      'Urgent battery & fuel line recovery',
    ],
  },
  {
    code: '09',
    requirement: 'DG Set Sales & Purchase',
    range: '5 KVA – 500 KVA',
    summary:
      'Supply of certified silent diesel generator sets and transparent evaluation for purchasing surplus or used commercial units.',
    deliverables: [
      'Load-tested & inspected units',
      'Fair valuation for used DG buyback',
      'Commissioning & warranty support',
    ],
  },
];

const SERVICE_IMG = '/src/assets/images/service_dg_maintenance_1795960737181.jpg';

export function ServicesPage({
  onSelectRequirementAndGoToForm,
  onOpenAdmin,
  onBackHome,
}: ServicesPageProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex-1 bg-slate-50">
      {/* Services Hero Banner */}
      <section className="bg-[#0A192F] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs sm:text-sm font-medium text-orange-400 tracking-wide mb-3">
                GC POWER SOLUTION &middot; Services Directory &middot; 5 KVA to 500 KVA
              </p>
              <h1
                style={{ textWrap: 'balance' }}
                className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]"
              >
                Industrial Generator Services, Maintenance &amp; Rental Solutions
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                From compact 5 KVA rental units to 500 KVA industrial power plants, our field
                engineers handle preventive maintenance, breakdown repairs, AMCs, installations,
                and load bank testing.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectRequirementAndGoToForm('Diesel Generator Service & Repair')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Book Service Enquiry</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={`tel:${COMPANY_PHONE_DISPLAY}`}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-orange-400" aria-hidden="true" />
                  <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
                </a>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-4 py-3 text-sm font-medium text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Open Enquiry Form
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
                {!imgError ? (
                  <img
                    src={SERVICE_IMG}
                    alt="GC POWER SOLUTION technician diagnosing commercial diesel generator engine and AMF panel"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center text-slate-300 text-sm">
                    Certified DG Engineering &amp; Diagnostics (5 KVA – 500 KVA)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 9-Service Catalog */}
      <section className="py-14 sm:py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-5 border-b border-slate-200">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A192F]">
                Specialized Power Services
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600">
                Select any service below to launch the enquiry form pre-configured for your
                requirement.
              </p>
            </div>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_CATALOG.map((service) => (
              <article
                key={service.requirement}
                className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-orange-600">
                      {service.code}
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
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              Supported Generator Makes
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Our service engineers carry diagnostic tooling and OEM-grade spares for all leading
              commercial and industrial DG brands.
            </p>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {GENERATOR_MAKES.filter((m) => m !== 'Other').map((make) => (
                <div
                  key={make}
                  className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-md text-sm font-semibold text-[#0A192F]"
                >
                  {make}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              Serviced KVA Ratings (5 KVA to 500 KVA)
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Rental fleet available from 5 KVA to 62 KVA; service, repair, AMC, and load testing
              covered across all ratings below.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {GENERATOR_CAPACITIES.filter((c) => c !== 'Other').map((cap) => (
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
