import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../utils/whatsapp.ts';

export function WhatsAppFloat() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with GC POWER SOLUTION on WhatsApp"
      className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 inline-flex items-center gap-2.5 h-12 px-4 sm:px-5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm shadow-lg border border-emerald-400/30 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span className="whitespace-nowrap">WhatsApp Us</span>
    </a>
  );
}
