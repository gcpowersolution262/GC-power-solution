import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import type { GeneratorCapacity, RequirementType } from '../types/enquiry.ts';
import { COMPANY_PHONE_DISPLAY, getWhatsAppUrl } from '../utils/whatsapp.ts';
import { CompanyContactSection } from './CompanyContactSection.tsx';
import { EnquiryForm } from './EnquiryForm.tsx';

interface EnquiryPageProps {
  selectedRequirement: RequirementType;
  onChangeRequirement: (req: RequirementType) => void;
  selectedCapacity: GeneratorCapacity;
  onChangeCapacity: (cap: GeneratorCapacity) => void;
  onOpenAdmin: () => void;
  onBackHome: () => void;
}

export function EnquiryPage({
  selectedRequirement,
  onChangeRequirement,
  selectedCapacity,
  onChangeCapacity,
  onOpenAdmin,
  onBackHome,
}: EnquiryPageProps) {
  return (
    <div className="flex-1 bg-white">
      {/* Compact Enquiry Page Header */}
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
                <span className="text-slate-200">Enquiry Form</span>
              </div>
              <h1
                style={{ textWrap: 'balance' }}
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.08]"
              >
                GC POWER SOLUTION &mdash; Service &amp; Rental Enquiry
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
                Submit your generator rental, repair, AMC, load testing, or emergency breakdown
                request below for fast quotation and technician dispatch.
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

      <EnquiryForm
        selectedRequirement={selectedRequirement}
        onChangeRequirement={onChangeRequirement}
        selectedCapacity={selectedCapacity}
        onChangeCapacity={onChangeCapacity}
      />

      <CompanyContactSection onOpenAdmin={onOpenAdmin} />
    </div>
  );
}
