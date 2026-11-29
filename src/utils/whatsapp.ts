import type { EnquiryRecord } from '../types/enquiry.ts';

export const COMPANY_PHONE_DISPLAY = '08310787170';
export const COMPANY_PHONE_SHORT = '8310787170';
export const COMPANY_WHATSAPP_NUMBER = '918310787170';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello GC POWER SOLUTION, I need information about Diesel Generator Rental / Service. Please contact me.';

export function getWhatsAppUrl(customMessage?: string): string {
  const message = customMessage || DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${COMPANY_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildEnquiryWhatsAppMessage(enquiry: EnquiryRecord): string {
  const effectiveCapacity =
    enquiry.capacity === 'Other' && enquiry.customCapacity
      ? enquiry.customCapacity
      : enquiry.capacity;

  const lines = [
    `Hello GC POWER SOLUTION,`,
    `I have submitted an enquiry on your portal.`,
    `Enquiry No: ${enquiry.enquiryNumber}`,
    `Customer / Company: ${enquiry.customer.companyName}`,
    `Contact Person: ${enquiry.customer.contactPerson}`,
    `Mobile: ${enquiry.customer.mobileNumber}`,
    `Requirement: ${enquiry.requirement}`,
    `Generator Capacity: ${effectiveCapacity}`,
    `Site / City: ${enquiry.customer.siteLocation}, ${enquiry.customer.city}`,
    `Please contact me with details.`,
  ];
  return lines.join('\n');
}
