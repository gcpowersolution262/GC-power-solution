import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, MessageCircle, Phone } from 'lucide-react';
import type { GeneratorCapacity } from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';
import { CompanyContactSection } from './CompanyContactSection.tsx';

interface RentalFleetPageProps {
  onSelectRentalAndGoToForm: (capacity: GeneratorCapacity) => void;
  onOpenAdmin: () => void;
  onBackHome: () => void;
}

type FleetTier = 'All' | 'Compact (5 – 15 KVA)' | 'Mid-Range (20 – 30 KVA)' | 'Heavy Duty (40 – 62.5 KVA)';

interface FleetUnit {
  code: string;
  capacity: GeneratorCapacity;
  displayTitle?: string;
  tier: Exclude<FleetTier, 'All'>;
  phase: string;
  enclosure: string;
  idealFor: string;
  highlights: string[];
}

const RENTAL_FLEET_CATALOG: FleetUnit[] = [
  {
    code: 'DG-01',
    capacity: '5 KVA',
    displayTitle: '5 KVA Small Petrol & Diesel Generator',
    tier: 'Compact (5 – 15 KVA)',
    phase: 'Portable Single-Phase',
    enclosure: 'Small Petrol / Silent Diesel',
    idealFor:
      'Small Petrol Generator and Portable Single-Phase Generator ideal for Interior Design & Carpentry Work, Small Construction Sites, Shops, and Events across Bangalore.',
    highlights: [
      'Small Petrol Generator & silent diesel options',
      'Portable single-phase power for hand tools & lights',
      'Daily, weekly & monthly hire across Bangalore',
    ],
  },
  {
    code: 'DG-02',
    capacity: '7.5 KVA',
    displayTitle: '7.5 KVA Portable Petrol & Diesel Generator',
    tier: 'Compact (5 – 15 KVA)',
    phase: 'Portable Single-Phase',
    enclosure: 'Small Petrol / Silent Canopy',
    idealFor:
      'Portable Single-Phase Generator and Small Petrol Generator suited for Interior Design & Carpentry Work, Small Construction Sites, Shops, Events, and ATMs in Bangalore.',
    highlights: [
      'Available in Small Petrol Generator & diesel models',
      'Steady single-phase voltage for saws, drills & lights',
      'Fast doorstep delivery across Bangalore',
    ],
  },
  {
    code: 'DG-03',
    capacity: '10 KVA',
    displayTitle: '10 KVA Petrol & Diesel Generator',
    tier: 'Compact (5 – 15 KVA)',
    phase: 'Portable Single-Phase / 3-Phase',
    enclosure: 'Small Petrol / Silent Canopy',
    idealFor:
      'Small Petrol Generator and Portable Single-Phase Generator built for Small Construction Sites, Interior Design & Carpentry Work, Shops, Clinics, and Events in Bangalore.',
    highlights: [
      'Small Petrol Generator & silent diesel choices',
      'Portable single-phase & three-phase output models',
      'Quick cable hookup with optional operator support',
    ],
  },
  {
    code: 'DG-04',
    capacity: '12.5 KVA',
    tier: 'Compact (5 – 15 KVA)',
    phase: 'Single / Three Phase',
    enclosure: 'Silent Canopy',
    idealFor: 'Showrooms, mid-size clinics, small workshops, and telecom sites.',
    highlights: [
      'CPCB-compliant low noise canopy',
      'Tested under resistive load prior to dispatch',
      'Optional fuel-included rental terms',
    ],
  },
  {
    code: 'DG-05',
    capacity: '15 KVA',
    tier: 'Compact (5 – 15 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent Canopy',
    idealFor: 'IT offices, restaurants, small fabrication units, and outdoor events.',
    highlights: [
      'Steady 3-phase output for AC & refrigeration',
      '24/7 breakdown backup support',
      'Flexible daily to yearly contracts',
    ],
  },
  {
    code: 'DG-06',
    capacity: '20 KVA',
    tier: 'Mid-Range (20 – 30 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent Canopy',
    idealFor: 'Commercial showrooms, construction lifts, schools, and banquet halls.',
    highlights: [
      'Heavy-duty alternator for inductive motor loads',
      'Trained DG operator available on shift',
      'Scheduled preventive checks included',
    ],
  },
  {
    code: 'DG-07',
    capacity: '25 KVA',
    tier: 'Mid-Range (20 – 30 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent / Open Option',
    idealFor: 'Small factories, CNC workshops, warehousing hubs, and retail buildings.',
    highlights: [
      'High fuel efficiency under continuous duty',
      'Digital AMF & safety shutdown protection',
      'Complete transport & site installation',
    ],
  },
  {
    code: 'DG-08',
    capacity: '30 KVA',
    tier: 'Mid-Range (20 – 30 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent Canopy',
    idealFor: 'Hospitals, nursing homes, commercial complexes, and batching sites.',
    highlights: [
      'Low vibration & acoustic insulation',
      'Rapid dispatch for emergency outages',
      'With/without diesel & operator options',
    ],
  },
  {
    code: 'DG-09',
    capacity: '40 KVA',
    tier: 'Heavy Duty (40 – 62.5 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent Canopy',
    idealFor: 'Manufacturing lines, hotels, cold storage, and large construction sites.',
    highlights: [
      'Built for 8–24 hour daily continuous shifts',
      'High starting surge tolerance for compressors',
      'Dedicated engineer commissioning at site',
    ],
  },
  {
    code: 'DG-10',
    capacity: '50 KVA',
    tier: 'Heavy Duty (40 – 62.5 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent Canopy',
    idealFor: 'Multi-floor corporate offices, mid-size plants, and infrastructure sites.',
    highlights: [
      'Kirloskar / Cummins / Mahindra fleet sets',
      'AMF panel & changeover synchronization',
      'Full preventive service during lease',
    ],
  },
  {
    code: 'DG-11',
    capacity: '62.5 KVA',
    tier: 'Heavy Duty (40 – 62.5 KVA)',
    phase: 'Three Phase',
    enclosure: 'Silent / Open Option',
    idealFor: 'Industrial production units, large hospitals, stone crushers, and high-rise projects.',
    highlights: [
      'Flagship 62.5 KVA rental workhorse',
      'Load-bank tested for 100% rated output',
      'Priority field service & standby swap guarantee',
    ],
  },
];

const FLEET_TIERS: FleetTier[] = [
  'All',
  'Compact (5 – 15 KVA)',
  'Mid-Range (20 – 30 KVA)',
  'Heavy Duty (40 – 62.5 KVA)',
];

const FLEET_IMG = '/src/assets/images/fleet_dg_rental_1795960737230.jpg';

export function RentalFleetPage({
  onSelectRentalAndGoToForm,
  onOpenAdmin,
  onBackHome,
}: RentalFleetPageProps) {
  const [activeTier, setActiveTier] = useState<FleetTier>('All');
  const [imgError, setImgError] = useState(false);

  const visibleUnits =
    activeTier === 'All'
      ? RENTAL_FLEET_CATALOG
      : RENTAL_FLEET_CATALOG.filter((unit) => unit.tier === activeTier);

  return (
    <div className="flex-1 bg-slate-50">
      {/* Compact Rental Fleet Header */}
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
                <span className="text-slate-200">Rental Fleet List</span>
              </div>
              <h1
                style={{ textWrap: 'balance' }}
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.08]"
              >
                Small Portable Petrol &amp; Silent Diesel Generator Rental in Bangalore
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Rent a <strong className="font-semibold text-white">Small Petrol Generator</strong>{' '}
                or{' '}
                <strong className="font-semibold text-white">
                  Portable Single-Phase Generator
                </strong>{' '}
                (5, 7.5, and 10 kVA) alongside silent diesel generators up to 62.5 kVA across
                Bangalore &mdash; ideal for{' '}
                <strong className="font-semibold text-white">
                  Interior Design &amp; Carpentry Work
                </strong>
                , <strong className="font-semibold text-white">Small Construction Sites</strong>,{' '}
                <strong className="font-semibold text-white">Shops</strong>, and{' '}
                <strong className="font-semibold text-white">Events</strong> with flexible daily,
                weekly, and monthly plans.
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

      {/* Complete Rental Fleet List (Immediately Visible Above the Fold) */}
      <section className="py-10 sm:py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-5 border-b border-slate-200">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
                Available Rental Units ({visibleUnits.length})
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select any KVA generator capacity below to pre-fill the DG Rental Enquiry Form.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter rental fleet by capacity tier"
              className="flex flex-wrap gap-2"
            >
              {FLEET_TIERS.map((tier) => {
                const isSelected = activeTier === tier;
                return (
                  <button
                    key={tier}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTier(tier)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#0A192F] text-white border-[#0A192F]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {tier}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleUnits.map((unit) => (
              <article
                key={unit.capacity}
                className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono-tabular font-semibold text-orange-600">
                      {unit.code} &middot; {unit.enclosure}
                    </span>
                    <span className="font-mono-tabular font-medium text-slate-600">
                      {unit.phase}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-3xl font-bold text-[#0A192F] font-mono-tabular">
                    {unit.displayTitle ?? `${unit.capacity} Diesel Generator`}
                  </h3>

                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{unit.idealFor}</p>

                  <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-700">
                    {unit.highlights.map((item) => (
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
                    onClick={() => onSelectRentalAndGoToForm(unit.capacity)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0A192F] hover:bg-orange-600 rounded-md transition-colors cursor-pointer"
                  >
                    <span>Rent {unit.capacity} Generator</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Fleet Logistics & Custom Higher KVA Note */}
      <section className="py-12 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
              {!imgError ? (
                <img
                  src={FLEET_IMG}
                  alt="GC POWER SOLUTION silent canopy diesel generator rental fleet"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-center text-slate-200 text-sm">
                  Silent DG Rental Fleet &mdash; 5 KVA to 62.5 KVA
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
              Flexible Rental Terms, Operator &amp; Site Logistics
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Every rental unit undergoes multi-point engine, alternator, and resistive load inspection
              prior to dispatch. Need custom parallel synchronization or higher capacities above 62.5 KVA?
              Our team arranges project-specific sets up to 500 KVA on request.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm text-slate-800">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-semibold text-[#0A192F]">Flexible Tenure</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Daily, Weekly, Monthly &amp; Yearly rental plans
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-semibold text-[#0A192F]">Operator &amp; Fuel Options</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Available with or without trained DG operator &amp; diesel
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-semibold text-[#0A192F]">End-to-End Logistics</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  Crane loading, delivery, cabling &amp; changeover setup
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md">
                <div className="font-semibold text-[#0A192F]">24/7 Maintenance Coverage</div>
                <div className="text-xs text-slate-600 mt-0.5">
                  On-call technician support &amp; preventive checks included
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CompanyContactSection onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
