import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FaqEntry {
  question: string;
  answer: string;
}

const HOMEPAGE_FAQS: FaqEntry[] = [
  {
    question: 'What generator capacities do you offer for rent in Bangalore?',
    answer:
      'We provide silent and portable generators on rent from 5 kVA to 62.5 kVA, including small portable petrol generators (5 kVA, 7.5 kVA, 10 kVA) for interior design, carpentry, and small construction sites, as well as silent diesel generators up to 62.5 kVA for offices, shops, and events.',
  },
  {
    question: 'What capacities and brands do you cover for generator service and AMC?',
    answer:
      'Our expert technicians handle service, breakdown repair, B-Check, C-Check, overhauling, and Annual Maintenance Contracts (AMC) for generators ranging from 5 kVA to 1500 kVA across all major brands including Cummins, Kirloskar, Mahindra Powerol, Ashok Leyland, Caterpillar, Greaves, and portable petrol units.',
  },
  {
    question: 'Do you provide 24/7 emergency generator breakdown service across Bangalore?',
    answer:
      'Yes, we offer 24/7 emergency breakdown and repair support across all areas of Bangalore including Kamakshipalya, Rajajinagar Industrial Area, Peenya, Electronic City, Whitefield, Bommasandra, Yelahanka, and Vijayanagar.',
  },
  {
    question: 'How quickly can a rental generator be delivered in Bangalore?',
    answer:
      'Depending on your location and kVA requirement, we typically dispatch and install rental units within 2 to 4 hours anywhere in Bangalore.',
  },
  {
    question: 'What common generator problems do your technicians repair?',
    answer:
      'We diagnose and fix starting/cranking issues, battery and starter motor faults, alternator rewinding, AMF/synchronization panel faults, engine overheating, oil/coolant leakage, and black smoke issues.',
  },
  {
    question: 'How can I book a generator rental or request a service technician?',
    answer:
      'You can call us directly at 08310787170, click the WhatsApp Us button on this page for an instant quote, or submit your details through our Enquiry Form.',
  },
];

export function HomepageFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      aria-labelledby="homepage-faq-heading"
      className="py-14 sm:py-16 bg-[#0F172A] text-white border-t border-slate-800"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] tracking-wide mb-2">
            <HelpCircle className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
            <span>Generator Rental &amp; Service Answers</span>
          </p>
          <h2
            id="homepage-faq-heading"
            className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight"
          >
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300">
            Quick answers covering Bangalore generator rentals (5–62.5 kVA), multi-brand service
            &amp; AMC (5–1500 kVA), emergency breakdowns, and dispatch timelines.
          </p>
        </div>

        <div className="space-y-3">
          {HOMEPAGE_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `homepage-faq-panel-${idx}`;
            return (
              <div
                key={item.question}
                className={`rounded-lg border transition-colors ${
                  isOpen
                    ? 'bg-slate-900 border-[#F59E0B]/60'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded-lg"
                >
                  <span className="flex items-start gap-3 text-sm sm:text-base font-semibold text-white">
                    <span className="font-mono-tabular text-xs sm:text-sm font-bold text-[#F59E0B] pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span>{item.question}</span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#F59E0B]' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div
                    id={panelId}
                    className="px-5 sm:px-6 pb-5 pt-0 pl-12 sm:pl-14 text-sm text-slate-300 leading-relaxed"
                  >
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
