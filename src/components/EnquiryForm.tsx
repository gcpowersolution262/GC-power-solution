import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MessageCircle,
  Phone,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  GENERATOR_CAPACITIES,
  GENERATOR_MAKES,
  REQUIREMENT_OPTIONS,
  SERVICE_TYPES,
  type AmcDetails,
  type CustomerInfo,
  type EnquiryPayload,
  type EnquiryRecord,
  type EnquirySubmissionResponse,
  type GeneralProjectDetails,
  type GeneratorCapacity,
  type RentalDetails,
  type RequirementType,
  type ServiceDetails,
} from '../types/enquiry.ts';
import {
  buildEnquiryWhatsAppMessage,
  COMPANY_PHONE_DISPLAY,
  getWhatsAppUrl,
} from '../utils/whatsapp.ts';

interface EnquiryFormProps {
  selectedRequirement: RequirementType;
  onChangeRequirement: (req: RequirementType) => void;
  selectedCapacity?: GeneratorCapacity;
  onChangeCapacity?: (cap: GeneratorCapacity) => void;
}

interface PendingPhoto {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
}

const INITIAL_CUSTOMER: CustomerInfo = {
  companyName: '',
  contactPerson: '',
  mobileNumber: '',
  whatsappNumber: '',
  email: '',
  address: '',
  siteLocation: '',
  city: '',
  pinCode: '',
};

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-600 transition-colors placeholder:text-slate-400';

const LABEL_CLASS = 'block text-sm font-medium text-slate-800 mb-1.5';

export function EnquiryForm({
  selectedRequirement,
  onChangeRequirement,
  selectedCapacity,
  onChangeCapacity,
}: EnquiryFormProps) {
  const [customer, setCustomer] = useState<CustomerInfo>(INITIAL_CUSTOMER);
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [capacity, setCapacity] = useState<GeneratorCapacity>(selectedCapacity ?? '25 KVA');
  const [customCapacity, setCustomCapacity] = useState('');

  // Rental State
  const [rental, setRental] = useState<RentalDetails>({
    requiredCapacity: '25 KVA',
    startDate: '',
    duration: 'Monthly',
    operatingHoursPerDay: '8 - 10 Hours / Day',
    enclosureType: 'Silent Generator',
    operatorOption: 'With Operator',
    fuelOption: 'Fuel Excluded',
    installationRequired: 'Yes',
    transportationRequired: 'Yes',
    siteLocation: '',
    additionalRequirements: '',
  });

  // Service State
  const [service, setService] = useState<ServiceDetails>({
    generatorCapacity: '25 KVA',
    generatorMake: 'Kirloskar',
    generatorModel: '',
    serialNumber: '',
    runningHours: '',
    serviceType: SERVICE_TYPES[0],
    problemDescription: '',
    problems: {
      engineProblem: false,
      alternatorProblem: false,
      batteryProblem: false,
      controlPanelProblem: false,
      fuelSystemProblem: false,
      coolingSystemProblem: false,
    },
    urgency: 'Normal Service',
    preferredServiceDate: '',
    photos: [],
  });
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);

  // AMC State
  const [amc, setAmc] = useState<AmcDetails>({
    generatorCapacity: '25 KVA',
    numberOfSets: '1',
    generatorMake: 'Kirloskar',
    siteLocation: '',
    amcDuration: '1 Year',
    serviceFrequency: 'Monthly',
    currentCondition: 'Excellent / Running',
    additionalRequirements: '',
  });

  // General State for other requirements
  const [general, setGeneral] = useState<GeneralProjectDetails>({
    preferredDate: '',
    siteLocation: '',
    additionalRequirements: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<EnquiryRecord | null>(null);

  // Sync external selectedCapacity prop when passed from Fleet page
  useEffect(() => {
    if (selectedCapacity) {
      setCapacity(selectedCapacity);
    }
  }, [selectedCapacity]);

  // Sync capacity into conditional sections when changed
  useEffect(() => {
    const capLabel = capacity === 'Other' && customCapacity ? customCapacity : capacity;
    setRental((prev) => ({ ...prev, requiredCapacity: capLabel }));
    setService((prev) => ({ ...prev, generatorCapacity: capLabel }));
    setAmc((prev) => ({ ...prev, generatorCapacity: capLabel }));
  }, [capacity, customCapacity]);

  // Sync Emergency Breakdown default urgency
  useEffect(() => {
    if (selectedRequirement === 'Emergency Breakdown Service') {
      setService((prev) => ({
        ...prev,
        urgency: 'Emergency Service',
        serviceType: 'Breakdown & Fault Diagnosis',
      }));
    }
  }, [selectedRequirement]);

  const updateCustomerField = (field: keyof CustomerInfo, value: string) => {
    setCustomer((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'mobileNumber' && sameAsMobile) {
        next.whatsappNumber = value;
      }
      return next;
    });
    if (field === 'siteLocation') {
      setRental((prev) => (prev.siteLocation ? prev : { ...prev, siteLocation: value }));
      setAmc((prev) => (prev.siteLocation ? prev : { ...prev, siteLocation: value }));
      setGeneral((prev) => (prev.siteLocation ? prev : { ...prev, siteLocation: value }));
    }
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const remainingSlots = 4 - pendingPhotos.length;
    if (remainingSlots <= 0) {
      setErrors((prev) => ({ ...prev, photos: 'Maximum 4 generator photos allowed.' }));
      return;
    }

    const toProcess = files.slice(0, remainingSlots);
    const nextPhotos: PendingPhoto[] = [];

    for (const file of toProcess) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          photos: 'Only JPG, PNG, or WebP images are supported.',
        }));
        continue;
      }
      if (file.size > 2 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          photos: `${file.name} exceeds the 2 MB file size limit.`,
        }));
        continue;
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
      });
      nextPhotos.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        mimeType: file.type,
        size: file.size,
        dataUrl,
      });
    }

    if (nextPhotos.length > 0) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.photos;
        return copy;
      });
      setPendingPhotos((prev) => [...prev, ...nextPhotos]);
    }
  };

  const removePhoto = (id: string) => {
    setPendingPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const validateForm = (): boolean => {
    const nextErrors: Record<string, string> = {};
    const mobileDigits = customer.mobileNumber.replace(/\D/g, '');
    const waDigits = customer.whatsappNumber.replace(/\D/g, '');
    const pinDigits = customer.pinCode.replace(/\D/g, '');

    if (!customer.companyName.trim()) {
      nextErrors.companyName = 'Customer / Company Name is required.';
    }
    if (!customer.contactPerson.trim()) {
      nextErrors.contactPerson = 'Contact Person Name is required.';
    }
    if (mobileDigits.length < 10 || mobileDigits.length > 13) {
      nextErrors.mobileNumber = 'Enter a valid 10-digit mobile number.';
    }
    if (waDigits.length < 10 || waDigits.length > 13) {
      nextErrors.whatsappNumber = 'Enter a valid 10-digit WhatsApp number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!customer.address.trim()) {
      nextErrors.address = 'Complete address is required.';
    }
    if (!customer.siteLocation.trim()) {
      nextErrors.siteLocation = 'Site location is required.';
    }
    if (!customer.city.trim()) {
      nextErrors.city = 'City is required.';
    }
    if (!/^\d{6}$/.test(pinDigits)) {
      nextErrors.pinCode = 'Enter a valid 6-digit PIN code.';
    }
    if (capacity === 'Other' && !customCapacity.trim()) {
      nextErrors.customCapacity = 'Please specify the required KVA capacity.';
    }

    if (selectedRequirement === 'Diesel Generator Rental') {
      if (!rental.startDate) {
        nextErrors.rentalStartDate = 'Please select a rental start date.';
      }
      if (!rental.siteLocation.trim() && !customer.siteLocation.trim()) {
        nextErrors.rentalSiteLocation = 'Please enter the rental site location.';
      }
    }

    if (
      selectedRequirement === 'Diesel Generator Service & Repair' ||
      selectedRequirement === 'Emergency Breakdown Service'
    ) {
      if (!service.problemDescription.trim()) {
        nextErrors.problemDescription = 'Please describe the generator issue or service scope.';
      }
    }

    if (selectedRequirement === 'Annual Maintenance Contract (AMC)') {
      const setsNum = Number(amc.numberOfSets);
      if (!amc.numberOfSets.trim() || Number.isNaN(setsNum) || setsNum < 1) {
        nextErrors.numberOfSets = 'Enter the number of DG sets (minimum 1).';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) {
      setSubmitError('Please review and complete the highlighted required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: EnquiryPayload = {
        customer: {
          ...customer,
          pinCode: customer.pinCode.replace(/\D/g, '').slice(0, 6),
        },
        requirement: selectedRequirement,
        capacity,
        ...(capacity === 'Other' ? { customCapacity: customCapacity.trim() } : {}),
      };

      if (selectedRequirement === 'Diesel Generator Rental') {
        payload.rentalDetails = {
          ...rental,
          siteLocation: rental.siteLocation.trim() || customer.siteLocation.trim(),
        };
      } else if (
        selectedRequirement === 'Diesel Generator Service & Repair' ||
        selectedRequirement === 'Emergency Breakdown Service'
      ) {
        payload.serviceDetails = service;
        if (pendingPhotos.length > 0) {
          payload.photoUploads = pendingPhotos.map((p) => ({
            name: p.name,
            mimeType: p.mimeType,
            dataUrl: p.dataUrl,
          }));
        }
      } else if (selectedRequirement === 'Annual Maintenance Contract (AMC)') {
        payload.amcDetails = {
          ...amc,
          siteLocation: amc.siteLocation.trim() || customer.siteLocation.trim(),
        };
      } else {
        payload.generalDetails = {
          ...general,
          siteLocation: general.siteLocation.trim() || customer.siteLocation.trim(),
        };
      }

      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as Partial<EnquirySubmissionResponse> & {
        error?: string;
      };

      if (!response.ok || !data.enquiry) {
        throw new Error(data.error || 'Failed to submit enquiry.');
      }

      setSubmittedEnquiry(data.enquiry);
      document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetFormForNewEnquiry = () => {
    setSubmittedEnquiry(null);
    setCustomer(INITIAL_CUSTOMER);
    setSameAsMobile(true);
    setPendingPhotos([]);
    setErrors({});
    setSubmitError('');
  };

  const isRental = selectedRequirement === 'Diesel Generator Rental';
  const isService =
    selectedRequirement === 'Diesel Generator Service & Repair' ||
    selectedRequirement === 'Emergency Breakdown Service';
  const isAmc = selectedRequirement === 'Annual Maintenance Contract (AMC)';

  if (submittedEnquiry) {
    const waHref = getWhatsAppUrl(buildEnquiryWhatsAppMessage(submittedEnquiry));
    const effectiveCap =
      submittedEnquiry.capacity === 'Other' && submittedEnquiry.customCapacity
        ? submittedEnquiry.customCapacity
        : submittedEnquiry.capacity;

    return (
      <section id="enquiry-form" className="py-14 sm:py-20 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-slate-200 rounded-xl bg-white p-6 sm:p-10 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700">
                  Enquiry Saved &amp; Administrator Notified
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#0A192F]">
                  Thank You for Your Enquiry
                </h2>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  Your request has been logged with GC POWER SOLUTION. Our engineering &amp; rental
                  dispatch desk will contact you shortly.
                </p>
              </div>
            </div>

            <div className="mt-8 p-5 bg-[#0A192F] text-white rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-slate-300">Unique Enquiry Number</div>
                <div className="mt-1 font-mono-tabular text-2xl sm:text-3xl font-semibold text-orange-400">
                  {submittedEnquiry.enquiryNumber}
                </div>
              </div>
              <div className="text-sm text-slate-300 sm:text-right">
                <div>Submitted: {new Date(submittedEnquiry.createdAt).toLocaleString('en-IN')}</div>
                <div>Status: New Enquiry</div>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 border-t border-b border-slate-200 py-6 text-sm">
              <div>
                <dt className="text-slate-500">Customer / Company</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {submittedEnquiry.customer.companyName}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Contact Person</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {submittedEnquiry.customer.contactPerson}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Service Requirement</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {submittedEnquiry.requirement}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Generator Capacity</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 font-mono-tabular">
                  {effectiveCap}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Mobile / WhatsApp</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 font-mono-tabular">
                  {submittedEnquiry.customer.mobileNumber} /{' '}
                  {submittedEnquiry.customer.whatsappNumber}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Site Location &amp; City</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">
                  {submittedEnquiry.customer.siteLocation}, {submittedEnquiry.customer.city} -{' '}
                  {submittedEnquiry.customer.pinCode}
                </dd>
              </div>
            </dl>

            <div className="no-print mt-8 flex flex-wrap items-center gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Enquiry on WhatsApp</span>
              </a>

              <a
                href={`tel:${COMPANY_PHONE_DISPLAY}`}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0A192F] hover:bg-slate-800 rounded-md transition-colors"
              >
                <Phone className="w-4 h-4 text-orange-400" aria-hidden="true" />
                <span className="font-mono-tabular">Call {COMPANY_PHONE_DISPLAY}</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print Confirmation</span>
              </button>

              <button
                type="button"
                onClick={resetFormForNewEnquiry}
                className="ml-auto text-sm font-semibold text-orange-600 hover:text-orange-700 underline underline-offset-4 cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="enquiry-form" className="py-14 sm:py-20 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-orange-600 tracking-wide">
              Online Request Desk &middot; GC POWER SOLUTION
            </p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#0A192F] tracking-tight">
              Diesel Generator Service &amp; Rental Enquiry Form
            </h2>
          </div>
          <div className="text-sm text-slate-600">
            Need urgent assistance? Call{' '}
            <a
              href={`tel:${COMPANY_PHONE_DISPLAY}`}
              className="font-mono-tabular font-semibold text-[#0A192F] hover:text-orange-600 underline underline-offset-4"
            >
              {COMPANY_PHONE_DISPLAY}
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-12">
          {/* 01. Customer Information */}
          <div>
            <div className="mb-6">
              <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                01. Customer Information
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Provide company, contact, and installation site details for accurate dispatch and
                quotation.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label htmlFor="companyName" className={LABEL_CLASS}>
                  Customer / Company Name <span className="text-orange-600">*</span>
                </label>
                <input
                  id="companyName"
                  type="text"
                  value={customer.companyName}
                  onChange={(e) => updateCustomerField('companyName', e.target.value)}
                  placeholder="e.g. Apex Precision Manufacturing Pvt. Ltd."
                  className={INPUT_CLASS}
                />
                {errors.companyName && (
                  <p className="mt-1 text-xs text-red-600">{errors.companyName}</p>
                )}
              </div>

              <div>
                <label htmlFor="contactPerson" className={LABEL_CLASS}>
                  Contact Person Name <span className="text-orange-600">*</span>
                </label>
                <input
                  id="contactPerson"
                  type="text"
                  value={customer.contactPerson}
                  onChange={(e) => updateCustomerField('contactPerson', e.target.value)}
                  placeholder="Full name of authorized contact"
                  className={INPUT_CLASS}
                />
                {errors.contactPerson && (
                  <p className="mt-1 text-xs text-red-600">{errors.contactPerson}</p>
                )}
              </div>

              <div>
                <label htmlFor="mobileNumber" className={LABEL_CLASS}>
                  Mobile Number <span className="text-orange-600">*</span>
                </label>
                <input
                  id="mobileNumber"
                  type="tel"
                  inputMode="tel"
                  value={customer.mobileNumber}
                  onChange={(e) => updateCustomerField('mobileNumber', e.target.value)}
                  placeholder="10-digit mobile number"
                  className={`${INPUT_CLASS} font-mono-tabular`}
                />
                {errors.mobileNumber && (
                  <p className="mt-1 text-xs text-red-600">{errors.mobileNumber}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="whatsappNumber" className="text-sm font-medium text-slate-800">
                    WhatsApp Number <span className="text-orange-600">*</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsMobile}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSameAsMobile(checked);
                        if (checked) {
                          setCustomer((prev) => ({ ...prev, whatsappNumber: prev.mobileNumber }));
                        }
                      }}
                      className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                    />
                    <span>Same as Mobile</span>
                  </label>
                </div>
                <input
                  id="whatsappNumber"
                  type="tel"
                  inputMode="tel"
                  value={customer.whatsappNumber}
                  onChange={(e) => {
                    setSameAsMobile(false);
                    updateCustomerField('whatsappNumber', e.target.value);
                  }}
                  placeholder="10-digit WhatsApp number"
                  className={`${INPUT_CLASS} font-mono-tabular`}
                />
                {errors.whatsappNumber && (
                  <p className="mt-1 text-xs text-red-600">{errors.whatsappNumber}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className={LABEL_CLASS}>
                  Email ID <span className="text-orange-600">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  value={customer.email}
                  onChange={(e) => updateCustomerField('email', e.target.value)}
                  placeholder="name@company.com"
                  className={INPUT_CLASS}
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="siteLocation" className={LABEL_CLASS}>
                  Site Location <span className="text-orange-600">*</span>
                </label>
                <input
                  id="siteLocation"
                  type="text"
                  value={customer.siteLocation}
                  onChange={(e) => updateCustomerField('siteLocation', e.target.value)}
                  placeholder="Industrial Area / Landmark / Project Site"
                  className={INPUT_CLASS}
                />
                {errors.siteLocation && (
                  <p className="mt-1 text-xs text-red-600">{errors.siteLocation}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label htmlFor="address" className={LABEL_CLASS}>
                  Complete Address <span className="text-orange-600">*</span>
                </label>
                <input
                  id="address"
                  type="text"
                  value={customer.address}
                  onChange={(e) => updateCustomerField('address', e.target.value)}
                  placeholder="Building / Plot No., Street, Area"
                  className={INPUT_CLASS}
                />
                {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
              </div>

              <div>
                <label htmlFor="city" className={LABEL_CLASS}>
                  City <span className="text-orange-600">*</span>
                </label>
                <input
                  id="city"
                  type="text"
                  value={customer.city}
                  onChange={(e) => updateCustomerField('city', e.target.value)}
                  placeholder="e.g. Bengaluru"
                  className={INPUT_CLASS}
                />
                {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
              </div>

              <div>
                <label htmlFor="pinCode" className={LABEL_CLASS}>
                  PIN Code <span className="text-orange-600">*</span>
                </label>
                <input
                  id="pinCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={customer.pinCode}
                  onChange={(e) =>
                    updateCustomerField('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="6-digit PIN code"
                  className={`${INPUT_CLASS} font-mono-tabular`}
                />
                {errors.pinCode && <p className="mt-1 text-xs text-red-600">{errors.pinCode}</p>}
              </div>
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* 02. Select Your Requirement */}
          <div>
            <div className="mb-5">
              <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                02. Select Your Requirement
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Choose the service you need. Specific technical fields below adjust automatically.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {REQUIREMENT_OPTIONS.map((option, idx) => {
                const active = selectedRequirement === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onChangeRequirement(option)}
                    aria-pressed={active}
                    className={`text-left px-4 py-3.5 rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                      active
                        ? 'bg-[#0A192F] text-white border-[#0A192F]'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400 hover:bg-white'
                    }`}
                  >
                    <div
                      className={`text-xs font-mono-tabular ${
                        active ? 'text-orange-400' : 'text-slate-400'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="mt-0.5 text-sm font-semibold">{option}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* 03. Generator Capacity */}
          <div>
            <div className="mb-5">
              <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                03. Generator Capacity
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                Service &amp; AMC covered from 5 KVA to 1500 KVA. Standard DG rental fleet available
                from 5 KVA to 62 KVA.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
              <div>
                <label htmlFor="generatorCapacity" className={LABEL_CLASS}>
                  Select Generator Capacity (KVA) <span className="text-orange-600">*</span>
                </label>
                <select
                  id="generatorCapacity"
                  value={capacity}
                  onChange={(e) => {
                    const nextCap = e.target.value as GeneratorCapacity;
                    setCapacity(nextCap);
                    onChangeCapacity?.(nextCap);
                  }}
                  className={INPUT_CLASS}
                >
                  {GENERATOR_CAPACITIES.map((cap) => (
                    <option key={cap} value={cap}>
                      {cap}
                    </option>
                  ))}
                </select>
              </div>

              {capacity === 'Other' && (
                <div>
                  <label htmlFor="customCapacity" className={LABEL_CLASS}>
                    Specify Generator Capacity <span className="text-orange-600">*</span>
                  </label>
                  <input
                    id="customCapacity"
                    type="text"
                    value={customCapacity}
                    onChange={(e) => setCustomCapacity(e.target.value)}
                    placeholder="e.g. 625 KVA or 750 KVA"
                    className={INPUT_CLASS}
                  />
                  {errors.customCapacity && (
                    <p className="mt-1 text-xs text-red-600">{errors.customCapacity}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <hr className="border-slate-200" />

          {/* 04. Conditional Technical Sections */}
          {isRental && (
            <div className="p-6 sm:p-8 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                  04. DG Rental Enquiry Details
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Configure duration, enclosure type, operator, fuel, and logistics for your DG
                  rental. Standard rental units: 5 KVA to 62 KVA.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="rentalCapacity" className={LABEL_CLASS}>
                    Required Generator Capacity
                  </label>
                  <select
                    id="rentalCapacity"
                    value={rental.requiredCapacity}
                    onChange={(e) =>
                      setRental((prev) => ({ ...prev, requiredCapacity: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {GENERATOR_CAPACITIES.map((cap) => (
                      <option key={cap} value={cap}>
                        {cap}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="rentalStartDate" className={LABEL_CLASS}>
                    Rental Start Date <span className="text-orange-600">*</span>
                  </label>
                  <input
                    id="rentalStartDate"
                    type="date"
                    value={rental.startDate}
                    onChange={(e) => {
                      setRental((prev) => ({ ...prev, startDate: e.target.value }));
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.rentalStartDate;
                        return copy;
                      });
                    }}
                    className={INPUT_CLASS}
                  />
                  {errors.rentalStartDate && (
                    <p className="mt-1 text-xs text-red-600">{errors.rentalStartDate}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="rentalDuration" className={LABEL_CLASS}>
                    Rental Duration
                  </label>
                  <select
                    id="rentalDuration"
                    value={rental.duration}
                    onChange={(e) =>
                      setRental((prev) => ({
                        ...prev,
                        duration: e.target.value as RentalDetails['duration'],
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="operatingHours" className={LABEL_CLASS}>
                    Operating Hours Per Day
                  </label>
                  <input
                    id="operatingHours"
                    type="text"
                    value={rental.operatingHoursPerDay}
                    onChange={(e) =>
                      setRental((prev) => ({ ...prev, operatingHoursPerDay: e.target.value }))
                    }
                    placeholder="e.g. 8 Hours / Day or 24 Hours"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <span className={LABEL_CLASS}>Silent / Open Generator</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Silent Generator', 'Open Generator'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setRental((prev) => ({ ...prev, enclosureType: type }))}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md border cursor-pointer transition-colors ${
                          rental.enclosureType === type
                            ? 'bg-[#0A192F] text-white border-[#0A192F]'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className={LABEL_CLASS}>Operator Requirement</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['With Operator', 'Without Operator'] as const).map((op) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => setRental((prev) => ({ ...prev, operatorOption: op }))}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md border cursor-pointer transition-colors ${
                          rental.operatorOption === op
                            ? 'bg-[#0A192F] text-white border-[#0A192F]'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className={LABEL_CLASS}>Fuel Scope</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Fuel Included', 'Fuel Excluded'] as const).map((fuel) => (
                      <button
                        key={fuel}
                        type="button"
                        onClick={() => setRental((prev) => ({ ...prev, fuelOption: fuel }))}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md border cursor-pointer transition-colors ${
                          rental.fuelOption === fuel
                            ? 'bg-[#0A192F] text-white border-[#0A192F]'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {fuel}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="installationRequired" className={LABEL_CLASS}>
                      Installation Required
                    </label>
                    <select
                      id="installationRequired"
                      value={rental.installationRequired}
                      onChange={(e) =>
                        setRental((prev) => ({
                          ...prev,
                          installationRequired: e.target.value as 'Yes' | 'No',
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="transportationRequired" className={LABEL_CLASS}>
                      Transportation Required
                    </label>
                    <select
                      id="transportationRequired"
                      value={rental.transportationRequired}
                      onChange={(e) =>
                        setRental((prev) => ({
                          ...prev,
                          transportationRequired: e.target.value as 'Yes' | 'No',
                        }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="rentalSiteLocation" className={LABEL_CLASS}>
                    Rental Site Location <span className="text-orange-600">*</span>
                  </label>
                  <input
                    id="rentalSiteLocation"
                    type="text"
                    value={rental.siteLocation}
                    onChange={(e) =>
                      setRental((prev) => ({ ...prev, siteLocation: e.target.value }))
                    }
                    placeholder="Specific delivery / installation site address or landmark"
                    className={INPUT_CLASS}
                  />
                  {errors.rentalSiteLocation && (
                    <p className="mt-1 text-xs text-red-600">{errors.rentalSiteLocation}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="rentalNotes" className={LABEL_CLASS}>
                    Additional Requirements
                  </label>
                  <textarea
                    id="rentalNotes"
                    rows={3}
                    value={rental.additionalRequirements}
                    onChange={(e) =>
                      setRental((prev) => ({ ...prev, additionalRequirements: e.target.value }))
                    }
                    placeholder="Cable length needed, AMF synchronization, changeover switch, site access notes..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {isService && (
            <div className="p-6 sm:p-8 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                  04. DG Service &amp; Repair Details
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Share generator make, serial details, fault symptoms, and photos for fast
                  diagnostic dispatch (5 KVA to 1500 KVA).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="serviceCapacity" className={LABEL_CLASS}>
                    Generator Capacity
                  </label>
                  <select
                    id="serviceCapacity"
                    value={service.generatorCapacity}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, generatorCapacity: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {GENERATOR_CAPACITIES.map((cap) => (
                      <option key={cap} value={cap}>
                        {cap}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="generatorMake" className={LABEL_CLASS}>
                    Generator Make
                  </label>
                  <select
                    id="generatorMake"
                    value={service.generatorMake}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, generatorMake: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {GENERATOR_MAKES.map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="generatorModel" className={LABEL_CLASS}>
                    Generator Model
                  </label>
                  <input
                    id="generatorModel"
                    type="text"
                    value={service.generatorModel}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, generatorModel: e.target.value }))
                    }
                    placeholder="e.g. KG1-62.5WS / QSB5.9"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="serialNumber" className={LABEL_CLASS}>
                    Serial Number
                  </label>
                  <input
                    id="serialNumber"
                    type="text"
                    value={service.serialNumber}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, serialNumber: e.target.value }))
                    }
                    placeholder="Engine / Alternator serial no."
                    className={`${INPUT_CLASS} font-mono-tabular`}
                  />
                </div>

                <div>
                  <label htmlFor="runningHours" className={LABEL_CLASS}>
                    Running Hours
                  </label>
                  <input
                    id="runningHours"
                    type="text"
                    value={service.runningHours}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, runningHours: e.target.value }))
                    }
                    placeholder="e.g. 2,450 hrs"
                    className={`${INPUT_CLASS} font-mono-tabular`}
                  />
                </div>

                <div>
                  <label htmlFor="serviceType" className={LABEL_CLASS}>
                    Service Type
                  </label>
                  <select
                    id="serviceType"
                    value={service.serviceType}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, serviceType: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {SERVICE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className={LABEL_CLASS}>Service Priority</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Emergency Service', 'Normal Service'] as const).map((urgency) => (
                      <button
                        key={urgency}
                        type="button"
                        onClick={() => setService((prev) => ({ ...prev, urgency }))}
                        className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-md border cursor-pointer transition-colors ${
                          service.urgency === urgency
                            ? urgency === 'Emergency Service'
                              ? 'bg-orange-600 text-white border-orange-600'
                              : 'bg-[#0A192F] text-white border-[#0A192F]'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {urgency}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="preferredServiceDate" className={LABEL_CLASS}>
                    Preferred Service Date
                  </label>
                  <input
                    id="preferredServiceDate"
                    type="date"
                    value={service.preferredServiceDate}
                    onChange={(e) =>
                      setService((prev) => ({ ...prev, preferredServiceDate: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="md:col-span-2">
                  <span className={LABEL_CLASS}>Select Problem Areas (Check all that apply)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {(
                      [
                        ['engineProblem', 'Engine Problem'],
                        ['alternatorProblem', 'Alternator Problem'],
                        ['batteryProblem', 'Battery Problem'],
                        ['controlPanelProblem', 'Control Panel Problem'],
                        ['fuelSystemProblem', 'Fuel System Problem'],
                        ['coolingSystemProblem', 'Cooling System Problem'],
                      ] as const
                    ).map(([key, label]) => (
                      <label
                        key={key}
                        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-md border text-sm cursor-pointer transition-colors ${
                          service.problems[key]
                            ? 'bg-orange-50 border-orange-400 text-[#0A192F] font-medium'
                            : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={service.problems[key]}
                          onChange={(e) =>
                            setService((prev) => ({
                              ...prev,
                              problems: { ...prev.problems, [key]: e.target.checked },
                            }))
                          }
                          className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="problemDescription" className={LABEL_CLASS}>
                    Problem Description <span className="text-orange-600">*</span>
                  </label>
                  <textarea
                    id="problemDescription"
                    rows={3}
                    value={service.problemDescription}
                    onChange={(e) => {
                      setService((prev) => ({ ...prev, problemDescription: e.target.value }));
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.problemDescription;
                        return copy;
                      });
                    }}
                    placeholder="Describe alarm codes, starting trouble, voltage fluctuation, oil leak, overheating, or required maintenance..."
                    className={INPUT_CLASS}
                  />
                  {errors.problemDescription && (
                    <p className="mt-1 text-xs text-red-600">{errors.problemDescription}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="generatorPhotos" className={LABEL_CLASS}>
                    Upload Generator Photos (Optional, up to 4 images, max 2 MB each)
                  </label>
                  <div className="border border-dashed border-slate-300 bg-white rounded-md p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label
                        htmlFor="generatorPhotos"
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0A192F] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer transition-colors"
                      >
                        <ImagePlus className="w-4 h-4 text-orange-600" aria-hidden="true" />
                        <span>Choose Photos</span>
                      </label>
                      <span className="text-xs text-slate-500">
                        JPG, PNG, or WebP &middot; Nameplate, control panel, or engine fault photos
                      </span>
                    </div>
                    <input
                      id="generatorPhotos"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />

                    {errors.photos && <p className="mt-2 text-xs text-red-600">{errors.photos}</p>}

                    {pendingPhotos.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {pendingPhotos.map((photo) => (
                          <div
                            key={photo.id}
                            className="relative border border-slate-200 rounded-md overflow-hidden bg-slate-50"
                          >
                            <img
                              src={photo.dataUrl}
                              alt={photo.name}
                              className="w-full h-24 object-cover"
                            />
                            <div className="p-1.5 flex items-center justify-between gap-1 text-xs text-slate-600">
                              <span className="truncate">{photo.name}</span>
                              <button
                                type="button"
                                onClick={() => removePhoto(photo.id)}
                                aria-label={`Remove ${photo.name}`}
                                className="text-red-600 hover:text-red-700 p-0.5 shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {isAmc && (
            <div className="p-6 sm:p-8 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                  04. Annual Maintenance Contract (AMC) Details
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Scheduled preventive maintenance plans for single or multi-DG industrial plants
                  (5 KVA to 1500 KVA).
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="amcCapacity" className={LABEL_CLASS}>
                    Generator Capacity
                  </label>
                  <select
                    id="amcCapacity"
                    value={amc.generatorCapacity}
                    onChange={(e) =>
                      setAmc((prev) => ({ ...prev, generatorCapacity: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {GENERATOR_CAPACITIES.map((cap) => (
                      <option key={cap} value={cap}>
                        {cap}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="numberOfSets" className={LABEL_CLASS}>
                    Number of DG Sets <span className="text-orange-600">*</span>
                  </label>
                  <input
                    id="numberOfSets"
                    type="number"
                    min={1}
                    max={500}
                    value={amc.numberOfSets}
                    onChange={(e) => {
                      setAmc((prev) => ({ ...prev, numberOfSets: e.target.value }));
                      setErrors((prev) => {
                        const copy = { ...prev };
                        delete copy.numberOfSets;
                        return copy;
                      });
                    }}
                    className={`${INPUT_CLASS} font-mono-tabular`}
                  />
                  {errors.numberOfSets && (
                    <p className="mt-1 text-xs text-red-600">{errors.numberOfSets}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="amcMake" className={LABEL_CLASS}>
                    Generator Make
                  </label>
                  <select
                    id="amcMake"
                    value={amc.generatorMake}
                    onChange={(e) =>
                      setAmc((prev) => ({ ...prev, generatorMake: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    {GENERATOR_MAKES.map((make) => (
                      <option key={make} value={make}>
                        {make}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="amcSiteLocation" className={LABEL_CLASS}>
                    Site Location
                  </label>
                  <input
                    id="amcSiteLocation"
                    type="text"
                    value={amc.siteLocation}
                    onChange={(e) =>
                      setAmc((prev) => ({ ...prev, siteLocation: e.target.value }))
                    }
                    placeholder="Plant / Building / Facility Location"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="amcDuration" className={LABEL_CLASS}>
                    AMC Duration
                  </label>
                  <select
                    id="amcDuration"
                    value={amc.amcDuration}
                    onChange={(e) =>
                      setAmc((prev) => ({
                        ...prev,
                        amcDuration: e.target.value as AmcDetails['amcDuration'],
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="1 Year">1 Year</option>
                    <option value="2 Years">2 Years</option>
                    <option value="3 Years">3 Years</option>
                    <option value="Custom">Custom</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="serviceFrequency" className={LABEL_CLASS}>
                    Service Frequency
                  </label>
                  <select
                    id="serviceFrequency"
                    value={amc.serviceFrequency}
                    onChange={(e) =>
                      setAmc((prev) => ({
                        ...prev,
                        serviceFrequency: e.target.value as AmcDetails['serviceFrequency'],
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Monthly">Monthly (12 Visits / Year)</option>
                    <option value="Bi-Monthly">Bi-Monthly (6 Visits / Year)</option>
                    <option value="Quarterly">Quarterly (4 Visits / Year)</option>
                    <option value="Half-Yearly">Half-Yearly (2 Visits / Year)</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="currentCondition" className={LABEL_CLASS}>
                    Current Generator Condition
                  </label>
                  <select
                    id="currentCondition"
                    value={amc.currentCondition}
                    onChange={(e) =>
                      setAmc((prev) => ({
                        ...prev,
                        currentCondition: e.target.value as AmcDetails['currentCondition'],
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="Excellent / Running">Excellent / Running</option>
                    <option value="Good / Minor Wear">Good / Minor Wear</option>
                    <option value="Needs Repair First">Needs Repair First</option>
                    <option value="Breakdown / Non-Operational">
                      Breakdown / Non-Operational
                    </option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="amcNotes" className={LABEL_CLASS}>
                    Additional Requirements
                  </label>
                  <textarea
                    id="amcNotes"
                    rows={3}
                    value={amc.additionalRequirements}
                    onChange={(e) =>
                      setAmc((prev) => ({ ...prev, additionalRequirements: e.target.value }))
                    }
                    placeholder="Comprehensive vs Non-Comprehensive AMC preference, oil/filter inclusion, standby SLA..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {!isRental && !isService && !isAmc && (
            <div className="p-6 sm:p-8 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="mb-6">
                <h3 className="font-display text-2xl font-bold text-[#0A192F]">
                  04. {selectedRequirement} Specifications
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  Share project timeline, site conditions, and technical scope.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="generalPreferredDate" className={LABEL_CLASS}>
                    Preferred Schedule Date
                  </label>
                  <input
                    id="generalPreferredDate"
                    type="date"
                    value={general.preferredDate}
                    onChange={(e) =>
                      setGeneral((prev) => ({ ...prev, preferredDate: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label htmlFor="generalSiteLocation" className={LABEL_CLASS}>
                    Project Site Location
                  </label>
                  <input
                    id="generalSiteLocation"
                    type="text"
                    value={general.siteLocation}
                    onChange={(e) =>
                      setGeneral((prev) => ({ ...prev, siteLocation: e.target.value }))
                    }
                    placeholder="Site address or industrial zone"
                    className={INPUT_CLASS}
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor="generalNotes" className={LABEL_CLASS}>
                    Scope &amp; Additional Requirements
                  </label>
                  <textarea
                    id="generalNotes"
                    rows={3}
                    value={general.additionalRequirements}
                    onChange={(e) =>
                      setGeneral((prev) => ({ ...prev, additionalRequirements: e.target.value }))
                    }
                    placeholder="Provide DG make, shifting distance, earthing/exhaust piping needs, spare part numbers, or load bank test duration..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="p-4 bg-red-50 border border-red-200 rounded-md flex items-start gap-3 text-sm text-red-800"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-slate-500">
              Upon submission, your unique enquiry number is generated and our engineering team is
              notified immediately.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2.5 px-8 py-4 text-sm sm:text-base font-bold tracking-wide text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-60 rounded-md shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? 'SUBMITTING...' : 'SUBMIT ENQUIRY'}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
