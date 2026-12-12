import { MapPin, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import {
  COMPANY_PHONE_DISPLAY,
  COMPANY_PHONE_SHORT,
  getWhatsAppUrl,
} from '../utils/whatsapp.ts';

interface CompanyContactSectionProps {
  onOpenAdmin?: () => void;
}

const BANGALORE_SERVICE_AREAS = [
  'Kamakshipalya',
  'Rajajinagar',
  'Rajajinagar Industrial Area',
  'Vijayanagar',
  'Yeshwanthpur',
  'Peenya Industrial Area',
  'Magadi Road',
  'Nagarbhavi',
  'Kengeri',
  'Electronic City',
  'Whitefield',
  'Bommasandra',
  'Bidadi',
  'Yelahanka',
  'Koramangala',
  'Hebbal',
  'Nelamangala',
  'Jigani',
  'Marathahalli',
  'Outer Ring Road',
  'Indiranagar',
  'HSR Layout',
  'Jayanagar',
  'JP Nagar',
  'Banashankari',
  'Devanahalli',
  'Malleshwaram',
  'Mysore Road',
  'All Over Bangalore (24/7 Dispatch)',
] as const;

export function CompanyContactSection({ onOpenAdmin }: CompanyContactSectionProps) {
  return (
    <footer
      id="contact"
      className="no-print bg-[#0F172A] text-white border-t border-slate-800 pb-24 md:pb-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              GC POWER SOLUTION
            </h2>
            <p className="mt-2 text-base font-medium text-[#FBBF24]">
              Diesel Generator Rental (5–62.5 kVA) | Service, Repair &amp; AMC (5–1500 kVA)
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Silent &amp; Open Diesel Generator Rental from 5 kVA to 62.5 kVA and multi-brand DG
              Set Maintenance, B-Check, C-Check, Overhauling, and AMC support from 5 kVA to 1500
              kVA across Bengaluru.
            </p>

            {/* Areas We Serve Across Bangalore */}
            <div className="mt-7 pt-6 border-t border-slate-800/90">
              <div className="text-xs font-semibold text-slate-300 mb-3">
                Areas We Serve in Bangalore
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BANGALORE_SERVICE_AREAS.map((area) => {
                  const isAllBangalore = area.startsWith('All Over Bangalore');
                  return (
                    <span
                      key={area}
                      className={`px-2 py-1 text-[11px] sm:text-xs font-medium rounded border ${
                        isAllBangalore
                          ? 'text-[#FBBF24] bg-amber-500/10 border-amber-500/30 font-semibold'
                          : 'text-slate-200 bg-slate-800/80 border-slate-700/80'
                      }`}
                    >
                      {area}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="border border-slate-800 bg-slate-900/70 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-400">Direct Telephone Desk</div>
              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="mt-2 flex items-center gap-2.5 text-xl font-semibold text-white hover:text-[#FBBF24] transition-colors font-mono-tabular"
              >
                <Phone className="w-5 h-5 text-[#F59E0B] shrink-0" aria-hidden="true" />
                <span>Call Us: {COMPANY_PHONE_SHORT}</span>
              </a>
              <p className="mt-1.5 text-xs text-slate-400 font-mono-tabular">
                Direct Dial: {COMPANY_PHONE_DISPLAY}
              </p>
            </div>

            <div className="border border-slate-800 bg-slate-900/70 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-400">Instant WhatsApp Desk</div>
              <a
                href={getWhatsAppUrl('Hi GC Power Solution, I need a quote for DG Rental/Service')}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center gap-2.5 text-xl font-semibold text-white hover:text-emerald-400 transition-colors font-mono-tabular"
              >
                <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>WhatsApp: {COMPANY_PHONE_SHORT}</span>
              </a>
              <p className="mt-1.5 text-xs text-slate-400">
                Fast quotation &amp; 24/7 emergency breakdown dispatch
              </p>
            </div>

            <div className="sm:col-span-2 border border-slate-800 bg-slate-900/70 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium text-slate-400">
                    Office &amp; Service Center Location
                  </div>
                  <address className="mt-1 not-italic text-sm sm:text-base font-medium text-white leading-relaxed">
                    35/3, 2nd Cross Rd, Kamakshipalya, Bengaluru, Karnataka 560079
                  </address>
                </div>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=35%2F3%2C+2nd+Cross+Rd%2C+Kamakshipalya%2C+Bengaluru%2C+Karnataka+560079"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                View on Maps
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span>&copy; {new Date().getFullYear()} GC POWER SOLUTION. All rights reserved.</span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
              <span>35/3, 2nd Cross Rd, Kamakshipalya, Bengaluru, Karnataka 560079</span>
            </span>
          </div>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#FBBF24]" aria-hidden="true" />
              <span>Admin Panel</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
