import { MessageCircle, Phone } from 'lucide-react';
import { getWhatsAppUrl } from '../utils/whatsapp.ts';

export function WhatsAppFloat() {
  const quoteUrl = getWhatsAppUrl('Hi GC Power Solution, I need a quote for DG Rental/Service');

  return (
    <>
      {/* Desktop Left-Side WhatsApp Quick Action */}
      <a
        href={quoteUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with GC POWER SOLUTION on WhatsApp"
        className="no-print hidden md:inline-flex fixed bottom-6 left-6 z-50 items-center gap-2.5 h-12 px-5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm shadow-lg border border-emerald-400/30 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">WhatsApp Us</span>
      </a>

      {/* Sticky Mobile Action Bar (Compact, Easy-to-Tap Dual CTA) */}
      <div
        role="region"
        aria-label="Quick Contact Actions"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800 px-3 py-2 grid grid-cols-2 gap-2.5 shadow-2xl"
      >
        <a
          href="tel:+918310787170"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-md bg-[#F59E0B] hover:bg-[#D97706] text-[#0F172A] font-bold text-sm transition-colors whitespace-nowrap"
        >
          <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href={quoteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm transition-colors whitespace-nowrap"
        >
          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp Us</span>
        </a>
      </div>
    </>
  );
}
