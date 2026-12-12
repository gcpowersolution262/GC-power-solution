import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import type { RequirementType } from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';

interface HeroAndShowcaseProps {
  onSelectRequirementAndScroll: (req: RequirementType) => void;
}

const HERO_IMG = '/src/assets/images/hero_diesel_generator_1795960736173.jpg';
const FLEET_IMG = '/src/assets/images/fleet_dg_rental_1795960737230.jpg';
const SERVICE_IMG = '/src/assets/images/service_dg_maintenance_1795960737181.jpg';

const TRUST_BADGES = [
  {
    icon: Clock,
    title: '24/7 Emergency Support',
    subtitle: 'Round-the-clock breakdown desk',
  },
  {
    icon: Truck,
    title: 'Fast Dispatch Across Bangalore',
    subtitle: 'Peenya, Whitefield, Electronic City & more',
  },
  {
    icon: Zap,
    title: '5–62.5 kVA Silent Rentals',
    subtitle: 'CPCB low-noise acoustic canopies',
  },
  {
    icon: Wrench,
    title: '5–1500 kVA Multi-Brand Service',
    subtitle: 'B-Check, C-Check, Overhaul & AMC',
  },
] as const;

export function HeroAndShowcase({ onSelectRequirementAndScroll }: HeroAndShowcaseProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [fleetImgError, setFleetImgError] = useState(false);
  const [serviceImgError, setServiceImgError] = useState(false);

  const heroWhatsAppUrl = getWhatsAppUrl(
    'Hi GC Power Solution, I need a quote for DG Rental/Service'
  );

  return (
    <>
      {/* Hero Banner */}
      <section
        id="top"
        className="relative bg-[#0F172A] text-white overflow-hidden border-b border-slate-800"
      >
        {/* Background Media + Contrast Scrim */}
        <div className="absolute inset-0">
          {!heroImgError ? (
            <img
              src={HERO_IMG}
              alt="GC POWER SOLUTION silent canopy industrial diesel generator installed on commercial pad in Bangalore"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover object-center opacity-45"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#0F172A]" />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0F172A] via-[#0F172A]/90 to-[#0F172A]/60"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold text-[#FBBF24] tracking-wide mb-3">
              GC POWER SOLUTION &middot; Bengaluru Industrial Power Specialists
            </p>

            <h1
              style={{ textWrap: 'balance' }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-white leading-[1.06]"
            >
              Reliable Diesel Generator Rental &amp; Industrial DG Service in Bangalore
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              <span className="font-semibold text-white">
                Silent DG Rentals (5 kVA to 62.5 kVA)
              </span>{' '}
              &amp;{' '}
              <span className="font-semibold text-[#FBBF24]">
                Expert Repair, B/C-Check &amp; AMC Services (5 kVA to 1500 kVA)
              </span>{' '}
              with 24/7 Rapid Response across Bangalore.
            </p>

            {/* Dual Hero CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href={heroWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-bold text-[#0F172A] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors shadow-sm whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Get Instant Quote on WhatsApp</span>
              </a>

              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <Phone className="w-4 h-4 text-[#FBBF24] shrink-0" aria-hidden="true" />
                <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Badge Trust Strip Right Below Hero */}
      <section aria-label="Service Guarantees" className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            {TRUST_BADGES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0 flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-md bg-[#0F172A] text-[#F59E0B] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#0F172A] leading-snug">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-600">{item.subtitle}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Two Distinct Core Service Pillars (Side-by-Side Cards) */}
      <section id="services" className="py-14 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#B45309] tracking-wide mb-1.5">
              Core Industrial Power Solutions
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
              Two Specialized Divisions Across Bangalore
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Whether you need an immediate silent rental generator or certified engineering
              maintenance for high-capacity plant DG sets, our Kamakshipalya dispatch desk delivers.
            </p>
          </div>

          <div id="fleet" className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Pillar 1: Diesel Generator Rental (5 kVA to 62.5 kVA) */}
            <article className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-slate-900 overflow-hidden">
                {!fleetImgError ? (
                  <img
                    src={FLEET_IMG}
                    alt="GC POWER SOLUTION acoustic silent diesel generator rental fleet 5 kVA to 62.5 kVA in Bangalore"
                    referrerPolicy="no-referrer"
                    onError={() => setFleetImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0F172A] to-slate-800 flex items-center justify-center p-8 text-white">
                    <span className="font-display text-2xl font-bold">
                      Diesel Generator Rental (5 kVA to 62.5 kVA)
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    01. Rental Division &middot; 5 kVA to 62.5 kVA &middot; Daily / Weekly / Monthly
                  </div>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    Diesel Generator Rental (5 kVA to 62.5 kVA)
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    100% fuel-efficient, low-noise Silent DG sets ideal for commercial offices,
                    retail shops, clinics, events, and construction sites. Flexible daily, weekly,
                    and monthly rental plans.
                  </p>

                  <ul className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
                    {[
                      'CPCB silent acoustic canopies',
                      '5, 7.5, 10, 15, 20, 25, 30, 40, 50, 62.5 kVA',
                      'Optional operator & fuel supply',
                      'Same-day Bangalore site delivery',
                    ].map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndScroll('Diesel Generator Rental')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#0F172A] bg-[#F59E0B] hover:bg-[#D97706] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Book Rental Generator</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={getWhatsAppUrl(
                      'Hi GC Power Solution, I want to enquire about Diesel Generator Rental (5 kVA - 62.5 kVA) in Bangalore.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-[#0F172A] hover:text-[#B45309] underline underline-offset-4 whitespace-nowrap"
                  >
                    WhatsApp Rental Rates
                  </a>
                </div>
              </div>
            </article>

            {/* Pillar 2: DG Set Service, Repair & AMC (5 kVA to 1500 kVA) */}
            <article className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[16/9] bg-slate-900 overflow-hidden">
                {!serviceImgError ? (
                  <img
                    src={SERVICE_IMG}
                    alt="Certified GC POWER SOLUTION engineer performing B-Check and AMF diagnostics on industrial DG set"
                    referrerPolicy="no-referrer"
                    onError={() => setServiceImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0F172A] to-slate-800 flex items-center justify-center p-8 text-white">
                    <Wrench className="w-10 h-10 text-[#F59E0B]" />
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    02. Engineering &amp; AMC Division &middot; 5 kVA to 1500 kVA
                  </div>
                  <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                    DG Set Service, Repair &amp; AMC (5 kVA to 1500 kVA)
                  </h3>
                  <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Authorized-grade maintenance for Cummins, Kirloskar, Mahindra Powerol, Ashok
                    Leyland, and Caterpillar. Includes B-Check, C-Check, alternator rewinding, AMF
                    panel repair, and Annual Maintenance Contracts (AMC).
                  </p>

                  <ul className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
                    {[
                      'B-Check, C-Check & major overhauling',
                      'Alternator rewinding & AVR calibration',
                      'AMF & synchronization panel repair',
                      'Comprehensive & non-comprehensive AMC',
                    ].map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <Check
                          className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndScroll('Diesel Generator Service & Repair')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F172A] hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Wrench className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                    <span>Book Service / Repair</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndScroll('Annual Maintenance Contract (AMC)')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                    <span>Request AMC Quote</span>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
