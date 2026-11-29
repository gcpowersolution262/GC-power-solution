import writeXlsxFile, { type Column } from 'write-excel-file/browser';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { EnquiryRecord } from '../types/enquiry.ts';

function formatCapacity(record: EnquiryRecord): string {
  if (record.capacity === 'Other' && record.customCapacity) {
    return `Other (${record.customCapacity})`;
  }
  return record.capacity;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function summarizeDetails(record: EnquiryRecord): string {
  if (record.rentalDetails) {
    const r = record.rentalDetails;
    return `Rental ${r.duration} from ${r.startDate || 'TBD'} | ${r.enclosureType} | ${r.operatorOption} | ${r.fuelOption} | ${r.operatingHoursPerDay || '-'} hrs/day`;
  }
  if (record.serviceDetails) {
    const s = record.serviceDetails;
    const issues = Object.entries(s.problems)
      .filter(([, v]) => v)
      .map(([k]) => k.replace(/Problem$/, ''))
      .join(', ');
    return `${s.generatorMake} ${s.generatorModel || ''} | ${s.urgency} | ${s.serviceType}${issues ? ` | Issues: ${issues}` : ''}`;
  }
  if (record.amcDetails) {
    const a = record.amcDetails;
    return `${a.numberOfSets} DG Set(s) | ${a.generatorMake} | ${a.amcDuration} (${a.serviceFrequency}) | ${a.currentCondition}`;
  }
  if (record.generalDetails) {
    return record.generalDetails.additionalRequirements || record.generalDetails.siteLocation || '-';
  }
  return '-';
}

function makeHeader(title: string) {
  return {
    value: title,
    fontWeight: 'bold' as const,
    backgroundColor: '#0A192F',
    color: '#FFFFFF',
  };
}

export async function exportEnquiriesToExcel(records: EnquiryRecord[]): Promise<void> {
  const columns: Column<EnquiryRecord>[] = [
    {
      header: makeHeader('Enquiry No'),
      width: 18,
      cell: (row) => ({ type: String, value: row.enquiryNumber }),
    },
    {
      header: makeHeader('Date & Time'),
      width: 22,
      cell: (row) => ({ type: String, value: formatDateTime(row.createdAt) }),
    },
    {
      header: makeHeader('Status'),
      width: 16,
      cell: (row) => ({ type: String, value: row.status }),
    },
    {
      header: makeHeader('Customer / Company'),
      width: 26,
      cell: (row) => ({ type: String, value: row.customer.companyName }),
    },
    {
      header: makeHeader('Contact Person'),
      width: 22,
      cell: (row) => ({ type: String, value: row.customer.contactPerson }),
    },
    {
      header: makeHeader('Mobile Number'),
      width: 16,
      cell: (row) => ({ type: String, value: row.customer.mobileNumber }),
    },
    {
      header: makeHeader('WhatsApp Number'),
      width: 16,
      cell: (row) => ({ type: String, value: row.customer.whatsappNumber }),
    },
    {
      header: makeHeader('Email ID'),
      width: 26,
      cell: (row) => ({ type: String, value: row.customer.email }),
    },
    {
      header: makeHeader('Requirement'),
      width: 30,
      cell: (row) => ({ type: String, value: row.requirement }),
    },
    {
      header: makeHeader('Capacity (KVA)'),
      width: 16,
      cell: (row) => ({ type: String, value: formatCapacity(row) }),
    },
    {
      header: makeHeader('Site Location'),
      width: 24,
      cell: (row) => ({ type: String, value: row.customer.siteLocation }),
    },
    {
      header: makeHeader('City'),
      width: 16,
      cell: (row) => ({ type: String, value: row.customer.city }),
    },
    {
      header: makeHeader('PIN Code'),
      width: 12,
      cell: (row) => ({ type: String, value: row.customer.pinCode }),
    },
    {
      header: makeHeader('Address'),
      width: 34,
      cell: (row) => ({ type: String, value: row.customer.address }),
    },
    {
      header: makeHeader('Technical Summary'),
      width: 48,
      cell: (row) => ({ type: String, value: summarizeDetails(row) }),
    },
    {
      header: makeHeader('Admin Notes'),
      width: 32,
      cell: (row) => ({ type: String, value: row.adminNotes || '-' }),
    },
  ];

  const dateStamp = new Date().toISOString().slice(0, 10);
  await writeXlsxFile(records, {
    columns,
    sheet: 'Enquiries',
  }).toFile(`GC_Power_Solution_Enquiries_${dateStamp}.xlsx`);
}

export function exportEnquiriesToPdf(records: EnquiryRecord[]): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFillColor(10, 25, 47);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('GC POWER SOLUTION — Enquiry Register', 32, 28);

  doc.setFontSize(9.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `Diesel Generator Rental | Service | Repair | AMC | Call: 08310787170 | Exported: ${new Date().toLocaleString('en-IN')}`,
    32,
    46
  );

  autoTable(doc, {
    startY: 80,
    styles: {
      fontSize: 8,
      cellPadding: 5,
      textColor: [15, 23, 42],
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
    },
    headStyles: {
      fillColor: [234, 88, 12],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    head: [
      [
        'Enquiry No',
        'Date & Time',
        'Customer / Company',
        'Contact & Phone',
        'Requirement',
        'Capacity',
        'City / Site',
        'Status',
      ],
    ],
    body: records.map((r) => [
      r.enquiryNumber,
      formatDateTime(r.createdAt),
      r.customer.companyName,
      `${r.customer.contactPerson}\n${r.customer.mobileNumber}`,
      r.requirement,
      formatCapacity(r),
      `${r.customer.city} (${r.customer.siteLocation})`,
      r.status,
    ]),
  });

  const dateStamp = new Date().toISOString().slice(0, 10);
  doc.save(`GC_Power_Solution_Enquiries_${dateStamp}.pdf`);
}
