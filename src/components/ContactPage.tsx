import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  COMPANY_PHONE_DISPLAY,
  COMPANY_PHONE_SHORT,
  getWhatsAppUrl,
} from '../utils/whatsapp.ts';
import { CompanyContactSection } from './CompanyContactSection.tsx';

interface ContactPageProps {
  onOpenEnquiry: () => void;
  onOpenAdmin: () => void;
  onBackHome: () => void;
}

const COMPANY_EMAIL = 'gcpowersolution262@gmail.com';
const OFFICE_ADDRESS = '35/3, 2nd Cross Rd, Kamakshipalya, Bengaluru, Karnataka 560079';
const GOOGLE_MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=35%2F3%2C+2nd+Cross+Rd%2C+Kamakshipalya%2C+Bengaluru%2C+Karnataka+560079';

export function ContactPage({ onOpenEnquiry, onOpenAdmin, onBackHome }: ContactPageProps) {
  return (
    <div className="flex-1 bg-slate-50">
      {/* Compact Contact Page Header */}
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
                <span className="text-slate-200">Contact Us</span>
              </div>
              <h1
                style={{ textWrap: 'balance' }}
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.08]"
              >
                GC POWER SOLUTION &mdash; Contact &amp; Service Center
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Reach our Bengaluru dispatch and service engineering desk directly by telephone,
                WhatsApp, or email for DG rental, breakdown repairs, AMCs, and spare parts.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Enquiry Form</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Contact Cards */}
      <section className="py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="mt-4 text-xs font-medium text-slate-500">Direct Telephone Desk</div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#0A192F] font-mono-tabular">
                  {COMPANY_PHONE_DISPLAY}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Speak directly with our dispatch engineer for urgent DG breakdowns, rental
                  availability, and site inspections.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <a
                  href={`tel:${COMPANY_PHONE_DISPLAY}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0A192F] hover:bg-orange-600 rounded-md transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call {COMPANY_PHONE_SHORT} Now</span>
                </a>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <MessageSquare className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="mt-4 text-xs font-medium text-slate-500">Instant WhatsApp Desk</div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#0A192F] font-mono-tabular">
                  +91 {COMPANY_PHONE_SHORT}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Send generator nameplate photos, fault videos, or site pin locations on WhatsApp
                  for quick quotations.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <a
                  href={getWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-[#0A192F]">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="mt-4 text-xs font-medium text-slate-500">Email &amp; Quotations</div>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#0A192F] break-all">
                  {COMPANY_EMAIL}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Share formal RFQ documents, AMC tender schedules, or multi-site service
                  requirements directly with our team.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100">
                <a
                  href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(
                    'Generator Service / Rental Enquiry - GC POWER SOLUTION'
                  )}`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                >
                  <Mail className="w-4 h-4" aria-hidden="true" />
                  <span>Send Email</span>
                </a>
              </div>
            </div>
          </div>

          {/* Office Address & Service Hours */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2.5 text-orange-600 text-xs font-semibold uppercase tracking-wide">
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Office &amp; Workshop Location</span>
                </div>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0A192F]">
                  Kamakshipalya Service Center, Bengaluru
                </h2>
                <address className="mt-3 not-italic text-base text-slate-700 leading-relaxed font-medium">
                  {OFFICE_ADDRESS}
                </address>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                  Conveniently positioned near Magadi Road &amp; Peenya Industrial Belt for rapid
                  mobilization of silent rental DG sets (5 KVA – 62.5 KVA) and mobile breakdown
                  engineering vans across Bengaluru and surrounding Karnataka industrial zones.
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0A192F] hover:bg-orange-600 rounded-md transition-colors"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onOpenEnquiry}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  <span>Request Site Visit</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-2.5 text-orange-600 text-xs font-semibold uppercase tracking-wide">
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>Operating Hours &amp; Coverage</span>
              </div>

              <dl className="divide-y divide-slate-100 text-sm">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Office &amp; Workshop</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0A192F]">
                    Mon – Sat, 9:00 AM – 7:00 PM
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Emergency Breakdown</dt>
                  <dd className="font-mono-tabular font-semibold text-orange-600">
                    24/7 Rapid Dispatch
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Rental Fleet Range</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0A192F]">
                    5 KVA – 62.5 KVA
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-slate-600">Service &amp; AMC Range</dt>
                  <dd className="font-mono-tabular font-semibold text-[#0A192F]">
                    5 KVA - 1500 KVA
                  </dd>
                </div>
              </dl>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-md flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-slate-600 leading-relaxed">
                  All enquiries submitted online receive a unique reference number and are routed
                  directly to our engineering dispatch desk.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CompanyContactSection onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
