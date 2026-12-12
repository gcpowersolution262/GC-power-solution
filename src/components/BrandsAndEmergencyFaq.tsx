import { useState } from 'react';
import { AlertTriangle, ChevronDown, MessageCircle, Phone, Wrench } from 'lucide-react';
import type { RequirementType } from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';

interface BrandsWeServiceSectionProps {
  onSelectRequirementAndScroll: (req: RequirementType) => void;
}

const SUPPORTED_BRANDS = [
  {
    name: 'Kirloskar (KOEL)',
    capacity: '5 kVA – 1010 kVA',
    detail: 'KOEL Green & DV series B-Check, C-Check, fuel pump calibration & AMC support',
  },
  {
    name: 'Cummins',
    capacity: '15 kVA – 1500 kVA',
    detail: 'QSB, NTA, KTA & VTA series overhauling, load testing & PCC controller diagnostics',
  },
  {
    name: 'Mahindra Powerol',
    capacity: '5 kVA – 625 kVA',
    detail: 'Silent canopy DG repair, coolant/lube service, starter motor & AVR maintenance',
  },
  {
    name: 'Ashok Leyland',
    capacity: '10 kVA – 500 kVA',
    detail: 'AL series heavy-duty engine overhauling, top-end service & alternator repair',
  },
  {
    name: 'Tata Motors (Tata DG)',
    capacity: '15 kVA – 250 kVA',
    detail: 'Tata DG scheduled preventive maintenance, filter kits, radiator & FIP repair',
  },
  {
    name: 'Cooper Corporation',
    capacity: '10 kVA – 250 kVA',
    detail: 'Cooper silent DG B/C-Check servicing, ECU fault diagnosis & spare parts',
  },
  {
    name: 'Perkins',
    capacity: '10 kVA – 1500 kVA',
    detail: 'Perkins engine top & major overhauling, injector service & genuine filter kits',
  },
  {
    name: 'Caterpillar (CAT)',
    capacity: '125 kVA – 1500 kVA',
    detail: 'Industrial CAT high-kVA load bank testing, EMCP panel repair & overhaul care',
  },
  {
    name: 'Greaves Cotton',
    capacity: '5 kVA – 500 kVA',
    detail: 'Greaves Power DG preventive maintenance, coolant flush & injector servicing',
  },
  {
    name: 'Eicher Engines',
    capacity: '5 kVA – 160 kVA',
    detail: 'Eicher Terra / TMTL DG set periodic servicing, AMC & breakdown recovery',
  },
  {
    name: 'Baudouin',
    capacity: '160 kVA – 1500 kVA',
    detail: 'High-horsepower Baudouin industrial DG maintenance, load testing & overhauling',
  },
  {
    name: 'Volvo Penta',
    capacity: '200 kVA – 750 kVA',
    detail: 'Volvo Penta industrial DG ECU diagnostics, cooling & scheduled AMC care',
  },
  {
    name: 'MTU',
    capacity: '250 kVA – 1500 kVA',
    detail: 'Heavy-capacity MTU data center & plant DG preventive maintenance & load checks',
  },
  {
    name: 'Stamford / Leroy-Somer (Alternators)',
    capacity: '5 kVA – 1500 kVA',
    detail: 'Alternator rewinding, AVR board replacement, diode bridge & bearing overhauls',
  },
  {
    name: 'Honda & Birla Ecogen (Portable Petrol Generators)',
    capacity: '2 kVA – 10 kVA',
    detail: 'Portable single-phase carburetor tuning, recoil/self-start & ignition coil repair',
  },
] as const;

const EMERGENCY_FAQ_ITEMS = [
  {
    question: '24/7 Emergency Diesel Generator Breakdown Repair in Bangalore',
    answer:
      'GC POWER SOLUTION operates a 24/7 emergency breakdown dispatch desk across Peenya, Electronic City, Whitefield, Bommasandra, Yelahanka, Bidadi, Jigani, and Hebbal. Our mobile field engineers carry diagnostic tools, batteries, belts, filters, and critical spares to restore power fast — and can mobilize a standby rental generator (5 kVA to 62.5 kVA) if your unit needs workshop overhauling.',
  },
  {
    question: 'Generator starting trouble, battery/starter motor & alternator repair',
    answer:
      'Self-starting failures are commonly caused by sulfated starter batteries, loose DC charging alternators, faulty starter motors/solenoids, air-locked fuel lines, or emergency stop relay trips. We perform on-site load testing of batteries, starter motor armature & bendix replacement, charging alternator calibration, and AC alternator AVR/diode/rewinding repairs across 5 kVA to 1500 kVA sets.',
  },
  {
    question: 'DG overheating, oil leakage, black smoke & fuel injection service',
    answer:
      'High coolant temperature trips, black exhaust smoke, and oil leaks point to choked radiators, worn water pumps/thermostats, clogged air/fuel filters, faulty fuel injectors, or turbocharger wear. Our engineers handle chemical radiator descaling, gasket & oil seal replacement, injector & FIP pump calibration, and top/major engine overhauling.',
  },
  {
    question: 'AMF / Synchronization panel fault troubleshooting & B-Check / C-Check maintenance',
    answer:
      'We troubleshoot DeepSea, ComAp, Woodward, and PCC AMF/synchronization panels for contactor chatter, mains-fail auto-transfer delays, reverse power trips, and sensor alarms. Alongside fault repair, we execute scheduled B-Check (250–500 hrs oil/filter service) and C-Check (1000–1500 hrs tappet clearance, coolant flush & load bank certification) for 5 kVA to 1500 kVA DG sets.',
  },
] as const;

export function BrandsWeServiceSection({
  onSelectRequirementAndScroll,
}: BrandsWeServiceSectionProps) {
  return (
    <section
      aria-labelledby="brands-we-service-heading"
      className="py-14 bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#B45309] tracking-wide mb-1.5">
              Multi-Brand Engineering Coverage
            </p>
            <h2
              id="brands-we-service-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight"
            >
              Brands We Service &amp; Repair (5 kVA to 1500 kVA)
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Dedicated breakdown troubleshooting, B-Check / C-Check preventive servicing, genuine OEM
              spares, and Annual Maintenance Contracts across all leading diesel and portable petrol
              generator OEMs in Bangalore.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectRequirementAndScroll('Diesel Generator Service & Repair')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-[#0F172A] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Book Multi-Brand Service</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUPPORTED_BRANDS.map((brand) => (
            <article
              key={brand.name}
              className="bg-slate-50 border border-slate-200 rounded-lg p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-[#B45309]">
                    {brand.capacity}
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                  {brand.name}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{brand.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function EmergencyFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="emergency-faq-heading"
      className="py-14 sm:py-16 bg-slate-50 border-t border-slate-200"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] tracking-wide mb-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              <span>24/7 Breakdown &amp; Diagnostics</span>
            </p>
            <h2
              id="emergency-faq-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight"
            >
              Emergency Breakdown &amp; Troubleshooting FAQ
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={`tel:${COMPANY_PHONE_DISPLAY}`}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-[#0F172A] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors whitespace-nowrap"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="font-mono-tabular">24/7 Dispatch: {COMPANY_PHONE_DISPLAY}</span>
            </a>
            <a
              href={getWhatsAppUrl(
                'Hi GC Power Solution, I need urgent DG breakdown troubleshooting support in Bangalore.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              <span>WhatsApp Engineer</span>
            </a>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {EMERGENCY_FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-semibold text-[#0F172A]">
                    {item.question}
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
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
