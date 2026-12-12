import { useState } from 'react';
import {
  Award,
  BadgeIndianRupee,
  ChevronDown,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { RequirementType } from '../types/enquiry.ts';
import { getWhatsAppUrl } from '../utils/whatsapp.ts';

interface QuickFinderAndTrustProps {
  onOpenDetailedForm: (req: RequirementType) => void;
}

type FinderRequirement =
  | 'Generator Rental (5 - 62.5 kVA)'
  | 'Generator Service / AMC (5 - 1500 kVA)';

const CAPACITY_OPTIONS = [
  '5 - 15 kVA',
  '20 - 30 kVA',
  '40 - 62.5 kVA',
  '125 - 500 kVA (Service Only)',
  '750 - 1500 kVA (Service Only)',
] as const;

const BANGALORE_AREAS = [
  'Peenya',
  'Electronic City',
  'Whitefield',
  'Yelahanka',
  'Bommasandra',
  'Bidadi',
  'Koramangala',
  'Hebbal',
  'Nelamangala',
  'Jigani',
  'Marathahalli',
  'Outer Ring Road',
] as const;

const VALUE_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Genuine Spare Parts',
    description:
      'OEM-grade oil, fuel, and air filters, AVRs, coolant, and V-belts stocked for Cummins, Kirloskar, Mahindra Powerol, Ashok Leyland, and CAT sets.',
  },
  {
    icon: Award,
    title: 'Zero-Downtime AMC Priority',
    description:
      'Preventive B-Check and C-Check calendars paired with priority breakdown SLA so hospitals, IT parks, and plants never lose backup power.',
  },
  {
    icon: BadgeIndianRupee,
    title: 'Transparent Pricing',
    description:
      'Clear daily/monthly rental tariffs and itemized service or overhauling estimates shared upfront with zero hidden callout fees.',
  },
  {
    icon: Users,
    title: 'Experienced Field Engineers',
    description:
      'Trained diesel mechanics and AMF control panel technicians operating mobile diagnostic vans across every industrial belt in Bangalore.',
  },
] as const;

const FAQ_ITEMS = [
  {
    question: 'How fast can you deliver a rental diesel generator in Bangalore?',
    answer:
      'Ready-to-dispatch silent DG sets from 5 kVA to 62.5 kVA are mobilized from our Kamakshipalya hub across Peenya, Whitefield, Electronic City, Yelahanka, and Bommasandra, typically arriving within 2 to 4 hours of order confirmation.',
  },
  {
    question: 'What is included in your Annual Maintenance Contract (AMC) and B/C-Check service?',
    answer:
      'Our AMC and scheduled B/C-Check packages cover lube oil and filter servicing, fuel and cooling system checks, battery and charging alternator inspection, AMF/changeover panel testing, load verification, and priority emergency callouts for 5 kVA to 1500 kVA sets.',
  },
  {
    question: 'Which generator brands and KVA capacities do you support?',
    answer:
      'We provide multi-brand servicing, repair, overhauling, and AMC for Cummins, Kirloskar, Mahindra Powerol, Ashok Leyland, Caterpillar, Perkins, Greaves, and Eicher DG sets from 5 kVA up to 1500 kVA, and offer silent DG rentals from 5 kVA to 62.5 kVA.',
  },
  {
    question: 'How quickly do your technicians respond to emergency breakdowns?',
    answer:
      'Our emergency breakdown desk operates 24/7 across Bangalore. Field engineers dispatch rapidly for starting failures, low oil pressure trips, voltage fluctuations, and alternator faults, with optional temporary silent rental backup if major repair is needed.',
  },
] as const;

export function QuickFinderAndTrust({ onOpenDetailedForm }: QuickFinderAndTrustProps) {
  const [requirement, setRequirement] = useState<FinderRequirement>(
    'Generator Rental (5 - 62.5 kVA)'
  );
  const [capacity, setCapacity] = useState<string>('20 - 30 kVA');
  const [area, setArea] = useState<string>('Peenya');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleRequirementChange = (nextReq: FinderRequirement) => {
    setRequirement(nextReq);
    if (nextReq === 'Generator Rental (5 - 62.5 kVA)' && capacity.includes('Service Only')) {
      setCapacity('40 - 62.5 kVA');
    } else if (
      nextReq === 'Generator Service / AMC (5 - 1500 kVA)' &&
      !capacity.includes('Service Only')
    ) {
      setCapacity('125 - 500 kVA (Service Only)');
    }
  };

  const cleanArea = area.trim() || 'Bangalore';
  const finderMessage = [
    'Hi GC Power Solution, I checked availability on your website:',
    `Requirement: ${requirement}`,
    `Capacity: ${capacity}`,
    `Area in Bangalore: ${cleanArea}`,
    'Please share availability and pricing.',
  ].join('\n');
  const finderWhatsAppUrl = getWhatsAppUrl(finderMessage);

  return (
    <>
      {/* Interactive Quick Generator & Service Finder */}
      <section className="py-14 bg-[#0F172A] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#FBBF24] tracking-wide mb-2">
                Instant Availability &amp; Pricing
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Quick Generator &amp; Service Finder
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Select your required KVA range and Bangalore location to get immediate availability,
                rental tariff, or B/C-Check service scheduling directly on WhatsApp.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
                <span>Need a formal RFQ or photo upload?</span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenDetailedForm(
                      requirement.startsWith('Generator Rental')
                        ? 'Diesel Generator Rental'
                        : 'Diesel Generator Service & Repair'
                    )
                  }
                  className="text-[#FBBF24] hover:text-[#F59E0B] font-semibold underline underline-offset-4 cursor-pointer"
                >
                  Open Detailed Enquiry Form
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white text-slate-900 rounded-lg p-6 sm:p-8 border border-slate-200 shadow-lg space-y-5">
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  1. Requirement Type
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      'Generator Rental (5 - 62.5 kVA)',
                      'Generator Service / AMC (5 - 1500 kVA)',
                    ] as const
                  ).map((option) => {
                    const active = requirement === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleRequirementChange(option)}
                        className={`px-3.5 py-2.5 text-left text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="finder-capacity"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    2. kVA Capacity
                  </label>
                  <select
                    id="finder-capacity"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30"
                  >
                    {CAPACITY_OPTIONS.map((cap) => (
                      <option key={cap} value={cap}>
                        {cap}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="finder-area"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    3. Area in Bangalore
                  </label>
                  <div className="relative">
                    <MapPin
                      className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="finder-area"
                      type="text"
                      list="bangalore-areas-list"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Peenya, Whitefield, Electronic City"
                      className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30"
                    />
                    <datalist id="bangalore-areas-list">
                      {BANGALORE_AREAS.map((hub) => (
                        <option key={hub} value={hub} />
                      ))}
                    </datalist>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>Popular hubs:</span>
                {BANGALORE_AREAS.slice(0, 5).map((hub) => (
                  <button
                    key={hub}
                    type="button"
                    onClick={() => setArea(hub)}
                    className={`px-2 py-1 rounded border text-xs transition-colors cursor-pointer ${
                      area === hub
                        ? 'border-[#F59E0B] bg-amber-50 text-[#0F172A] font-semibold'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {hub}
                  </button>
                ))}
              </div>

              <a
                href={finderWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-[#0F172A] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Check Availability &amp; Price</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose GC POWER SOLUTION */}
      <section className="py-14 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#B45309] tracking-wide mb-1.5">
              Engineering Standards
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Why Choose GC POWER SOLUTION
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Built for industrial reliability, zero-downtime site compliance, and responsive service
              across Bengaluru.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-md bg-[#0F172A] text-[#F59E0B] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section className="py-14 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="text-xs font-semibold text-[#B45309] tracking-wide mb-1.5">
              Common Questions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Diesel Generator Rental &amp; Service FAQ
            </h2>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            {FAQ_ITEMS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0F172A]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#D97706]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
