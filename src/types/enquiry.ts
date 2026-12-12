export const REQUIREMENT_OPTIONS = [
  'Diesel Generator Rental',
  'Diesel Generator Service & Repair',
  'Annual Maintenance Contract (AMC)',
  'DG Installation & Commissioning',
  'DG Shifting & Transportation',
  'DG Load Testing',
  'DG Spare Parts Supply',
  'Emergency Breakdown Service',
  'DG Set Sales & Purchase',
] as const;

export type RequirementType = (typeof REQUIREMENT_OPTIONS)[number];

export const GENERATOR_CAPACITIES = [
  '5 KVA',
  '7.5 KVA',
  '10 KVA',
  '12.5 KVA',
  '15 KVA',
  '20 KVA',
  '25 KVA',
  '30 KVA',
  '40 KVA',
  '50 KVA',
  '62.5 KVA',
  '75 KVA',
  '82.5 KVA',
  '100 KVA',
  '125 KVA',
  '150 KVA',
  '160 KVA',
  '180 KVA',
  '200 KVA',
  '250 KVA',
  '300 KVA',
  '320 KVA',
  '350 KVA',
  '400 KVA',
  '450 KVA',
  '500 KVA',
  '625 KVA',
  '750 KVA',
  '825 KVA',
  '1000 KVA',
  '1250 KVA',
  '1500 KVA',
  'Other',
] as const;

export type GeneratorCapacity = (typeof GENERATOR_CAPACITIES)[number];

export const GENERATOR_MAKES = [
  'Kirloskar',
  'Cummins',
  'Mahindra',
  'Ashok Leyland',
  'Tata Motors',
  'Cooper Corporation',
  'Perkins',
  'CAT',
  'Greaves Cotton',
  'Eicher',
  'Baudouin',
  'Volvo Penta',
  'MTU',
  'Honda / Birla Petrol',
  'Other',
] as const;

export type GeneratorMake = (typeof GENERATOR_MAKES)[number];

export const SERVICE_TYPES = [
  'Preventive Maintenance (A/B/C Check)',
  'Breakdown & Fault Diagnosis',
  'Engine Overhauling',
  'Alternator Repair & Rewinding',
  'AMF / Control Panel Service',
  'Oil, Filter & Coolant Service',
  'Fuel Injection & Pump Calibration',
  'Other Service',
] as const;

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Quotation Sent',
  'Confirmed',
  'Completed',
  'Cancelled',
] as const;

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface CustomerInfo {
  companyName: string;
  contactPerson: string;
  mobileNumber: string;
  whatsappNumber: string;
  email: string;
  address: string;
  siteLocation: string;
  city: string;
  pinCode: string;
}

export interface RentalDetails {
  requiredCapacity: string;
  startDate: string;
  duration: 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
  operatingHoursPerDay: string;
  enclosureType: 'Silent Generator' | 'Open Generator';
  operatorOption: 'With Operator' | 'Without Operator';
  fuelOption: 'Fuel Included' | 'Fuel Excluded';
  installationRequired: 'Yes' | 'No';
  transportationRequired: 'Yes' | 'No';
  siteLocation: string;
  additionalRequirements: string;
}

export interface ServiceProblemFlags {
  engineProblem: boolean;
  alternatorProblem: boolean;
  batteryProblem: boolean;
  controlPanelProblem: boolean;
  fuelSystemProblem: boolean;
  coolingSystemProblem: boolean;
}

export interface UploadedPhotoMeta {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface ServiceDetails {
  generatorCapacity: string;
  generatorMake: string;
  generatorModel: string;
  serialNumber: string;
  runningHours: string;
  serviceType: string;
  problemDescription: string;
  problems: ServiceProblemFlags;
  urgency: 'Emergency Service' | 'Normal Service';
  preferredServiceDate: string;
  photos: UploadedPhotoMeta[];
}

export interface AmcDetails {
  generatorCapacity: string;
  numberOfSets: string;
  generatorMake: string;
  siteLocation: string;
  amcDuration: '1 Year' | '2 Years' | '3 Years' | 'Custom';
  serviceFrequency: 'Monthly' | 'Bi-Monthly' | 'Quarterly' | 'Half-Yearly';
  currentCondition: 'Excellent / Running' | 'Good / Minor Wear' | 'Needs Repair First' | 'Breakdown / Non-Operational';
  additionalRequirements: string;
}

export interface GeneralProjectDetails {
  preferredDate: string;
  siteLocation: string;
  additionalRequirements: string;
}

export interface EnquiryPayload {
  customer: CustomerInfo;
  requirement: RequirementType;
  capacity: GeneratorCapacity;
  customCapacity?: string;
  rentalDetails?: RentalDetails;
  serviceDetails?: ServiceDetails;
  amcDetails?: AmcDetails;
  generalDetails?: GeneralProjectDetails;
  photoUploads?: Array<{
    name: string;
    mimeType: string;
    dataUrl: string;
  }>;
}

export interface EnquiryRecord {
  id: string;
  enquiryNumber: string;
  createdAt: string;
  updatedAt: string;
  status: EnquiryStatus;
  adminNotes: string;
  customer: CustomerInfo;
  requirement: RequirementType;
  capacity: string;
  customCapacity?: string;
  rentalDetails?: RentalDetails;
  serviceDetails?: ServiceDetails;
  amcDetails?: AmcDetails;
  generalDetails?: GeneralProjectDetails;
}

export interface AdminNotification {
  id: string;
  enquiryId: string;
  enquiryNumber: string;
  customerName: string;
  companyName: string;
  requirement: RequirementType;
  capacity: string;
  mobileNumber: string;
  createdAt: string;
  read: boolean;
  message: string;
}

export interface EnquirySubmissionResponse {
  success: boolean;
  enquiry: EnquiryRecord;
  notificationSent: boolean;
}

export type StaffRole = 'admin' | 'staff';

export interface StaffAccount {
  id: string;
  username: string;
  fullName: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}
