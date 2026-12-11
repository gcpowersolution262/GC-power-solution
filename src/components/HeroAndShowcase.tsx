import { useState } from 'react';
import { ArrowDownRight, Phone, ShieldCheck, Wrench } from 'lucide-react';
import type { RequirementType } from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';

interface HeroAndShowcaseProps {
  onSelectRequirementAndScroll: (req: RequirementType) => void;
}

const HERO_IMG = '/src/assets/images/hero_diesel_generator_1795960736173.jpg';
const FLEET_IMG = '/src/assets/images/fleet_dg_rental_1795960737230.jpg';
const SERVICE_IMG = '/src/assets/images/service_dg_maintenance_1795960737181.jpg';

export function HeroAndShowcase({ onSelectRequirementAndScroll }: HeroAndShowcaseProps) {
  const [heroImgError, setHeroImgError] = useState(false);
  const [fleetImgError, setFleetImgError] = useState(false);
  const [serviceImgError, setServiceImgError] = useState(false);

  const scrollToForm = () => {
    const el = document.getElementById('enquiry-form');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Hero Banner with Professional Diesel Generator Background */}
      <section
        id="top"
        className="relative bg-[#0A192F] text-white overflow-hidden border-b border-slate-800"
      >
        {/* Background Media + Measured Scrim */}
        <div className="absolute inset-0">
          {!heroImgError ? (
            <img
              src={HERO_IMG}
              alt="GC POWER SOLUTION silent canopy industrial diesel generator installed on commercial concrete pad"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="w-full h-full object-cover object-center opacity-55"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#081224] via-[#0F2342] to-[#1E293B]" />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#071122]/95 via-[#0A192F]/85 to-[#0A192F]/50"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-xs sm:text-sm font-medium text-orange-400 tracking-wide mb-4">
              GC POWER SOLUTION &middot; Petrol DG Rent &middot; Service &middot; Maintenance
            </p>

            <h1
              style={{ textWrap: 'balance' }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08]"
            >
              Industrial Diesel Generator Rental, Service &amp; Maintenance
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Dependable power backup and certified engineering care for factories, commercial towers,
              hospitals, and construction sites. Silent DG sets on rent from{' '}
              <span className="font-semibold text-white">5 KVA to 62 KVA</span> and complete service,
              repair, and AMC support from{' '}
              <span className="font-semibold text-white">5 KVA to 1500 KVA</span>.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToForm}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 whitespace-nowrap shrink-0"
              >
                <span>Submit Generator Enquiry</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm sm:text-base font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/25 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-4 h-4 text-orange-400" aria-hidden="true" />
                <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
              </a>

              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-200 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
              >
                WhatsApp Support Desk
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Specification Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="py-6 sm:pr-6">
              <div className="font-mono-tabular text-2xl font-semibold text-[#0A192F]">
                5 – 1500 KVA
              </div>
              <div className="mt-1 text-sm text-slate-600">
                Generator Service, Repair &amp; AMC Capacity
              </div>
            </div>
            <div className="py-6 sm:px-6">
              <div className="font-mono-tabular text-2xl font-semibold text-[#0A192F]">
                5 – 62 KVA
              </div>
              <div className="mt-1 text-sm text-slate-600">
                Silent Diesel Generator Rental Fleet
              </div>
            </div>
            <div className="py-6 sm:px-6">
              <div className="font-mono-tabular text-2xl font-semibold text-[#0A192F]">
                24/7 Dispatch
              </div>
              <div className="mt-1 text-sm text-slate-600">
                Emergency Breakdown &amp; Site Commissioning
              </div>
            </div>
            <div className="py-6 sm:pl-6">
              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="font-mono-tabular text-2xl font-semibold text-orange-600 hover:text-orange-700 transition-colors"
              >
                {COMPANY_PHONE_DISPLAY}
              </a>
              <div className="mt-1 text-sm text-slate-600">
                Direct Call &amp; WhatsApp Desk
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities & Fleet Showcase */}
      <section id="services" className="py-14 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A192F] tracking-tight">
              Complete Diesel Power Lifecycle Support
            </h2>
            <p className="mt-2 text-base text-slate-600">
              Select a service category below to pre-fill the enquiry form, or customize your
              exact requirement directly in the form.
            </p>
          </div>

          <div id="fleet" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Rental Fleet Feature Card (7 cols) */}
            <article className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[16/9] sm:aspect-[16/9] bg-slate-900 overflow-hidden">
                {!fleetImgError ? (
                  <img
                    src={FLEET_IMG}
                    alt="GC POWER SOLUTION acoustic silent diesel generator rental fleet from 5 KVA to 62 KVA"
                    referrerPolicy="no-referrer"
                    onError={() => setFleetImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0A192F] to-slate-800 flex items-center justify-center p-8 text-white">
                    <span className="font-display text-2xl font-bold">
                      Silent Diesel Generator Rental Fleet (5 KVA – 62 KVA)
                    </span>
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    01. Rental Fleet &middot; 5 KVA to 62 KVA &middot; Daily / Weekly / Monthly / Yearly
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0A192F]">
                    Acoustic Silent DG Sets Ready for Rapid Deployment
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Fuel-efficient silent and open diesel generators with flexible operator, fuel,
                    transportation, and on-site installation packages for commercial operations and
                    infrastructure projects.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-sm font-medium text-slate-700">
                    Capacities: 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 62.5 KVA
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndScroll('Diesel Generator Rental')}
                    className="px-4 py-2 text-sm font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Enquire for DG Rental
                  </button>
                </div>
              </div>
            </article>

            {/* Service & AMC Column (5 cols) */}
            <article className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-slate-900 overflow-hidden">
                {!serviceImgError ? (
                  <img
                    src={SERVICE_IMG}
                    alt="Certified GC POWER SOLUTION engineer servicing a commercial diesel generator and AMF control panel"
                    referrerPolicy="no-referrer"
                    onError={() => setServiceImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#0A192F] to-slate-800 flex items-center justify-center p-8 text-white">
                    <Wrench className="w-10 h-10 text-orange-400" />
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    02. Engineering &amp; AMC &middot; 5 KVA to 1500 KVA
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#0A192F]">
                    Multi-Brand Service, Repair &amp; Annual Maintenance
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    Preventive checks, engine overhauling, alternator rewinding, AMF panel diagnostics,
                    load bank testing, and genuine spare parts for Kirloskar, Cummins, Mahindra,
                    Ashok Leyland, Perkins, and CAT sets.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndScroll('Diesel Generator Service & Repair')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Wrench className="w-4 h-4" aria-hidden="true" />
                    <span>Book Service / Repair</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectRequirementAndScroll('Annual Maintenance Contract (AMC)')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>AMC Proposal</span>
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
