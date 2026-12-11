import { MapPin, MessageSquare, Phone, ShieldCheck } from 'lucide-react';
import {
  COMPANY_PHONE_DISPLAY,
  COMPANY_PHONE_SHORT,
  getWhatsAppUrl,
} from '../utils/whatsapp.ts';

interface CompanyContactSectionProps {
  onOpenAdmin?: () => void;
}

export function CompanyContactSection({ onOpenAdmin }: CompanyContactSectionProps) {
  return (
    <footer id="contact" className="no-print bg-[#0A192F] text-white border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              GC POWER SOLUTION
            </h2>
            <p className="mt-2 text-base font-medium text-orange-400">
              Diesel Generator Rental | Service | Repair | AMC | Installation
            </p>
            <p className="mt-4 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Generator Service &amp; AMC from 5 KVA to 1500 KVA. Silent &amp; Open Diesel Generator
              Rental available from 5 KVA to 62 KVA with rapid site dispatch, operator support,
              load testing, and preventive maintenance.
            </p>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="border border-slate-800 bg-[#0F2342]/70 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-400">Direct Telephone Desk</div>
              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="mt-2 flex items-center gap-2.5 text-xl font-semibold text-white hover:text-orange-400 transition-colors font-mono-tabular"
              >
                <Phone className="w-5 h-5 text-orange-500 shrink-0" aria-hidden="true" />
                <span>Call Us: {COMPANY_PHONE_SHORT}</span>
              </a>
              <p className="mt-1.5 text-xs text-slate-400 font-mono-tabular">
                Alternate Dial: {COMPANY_PHONE_DISPLAY}
              </p>
            </div>

            <div className="border border-slate-800 bg-[#0F2342]/70 rounded-lg p-5">
              <div className="text-xs font-medium text-slate-400">Instant WhatsApp Desk</div>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center gap-2.5 text-xl font-semibold text-white hover:text-emerald-400 transition-colors font-mono-tabular"
              >
                <MessageSquare className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>WhatsApp: {COMPANY_PHONE_SHORT}</span>
              </a>
              <p className="mt-1.5 text-xs text-slate-400">
                Fast quotation &amp; emergency breakdown coordination
              </p>
            </div>

            <div className="sm:col-span-2 border border-slate-800 bg-[#0F2342]/70 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-medium text-slate-400">Office &amp; Service Center Location</div>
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
              <MapPin className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
              <span>35/3, 2nd Cross Rd, Kamakshipalya, Bengaluru, Karnataka 560079</span>
            </span>
          </div>

          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
              <span>Admin Panel</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
