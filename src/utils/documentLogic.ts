import * as XLSX from 'xlsx';
import type {
  ExtractedContactRecord,
  Language,
  RawExtractionPayload,
  RecordQuality,
} from '../types/document';

const BENGALI_DIGITS: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function bengaliToAsciiDigits(input: string): string {
  return input.replace(/[০-৯]/g, (ch) => BENGALI_DIGITS[ch] ?? ch);
}

export function normalizePhoneNumber(raw: string): string {
  if (!raw) return '';
  const ascii = bengaliToAsciiDigits(raw).trim();
  // Keep leading + if international, strip spaces/dashes/parentheses
  const hasPlus = ascii.startsWith('+');
  const digitsOnly = ascii.replace(/[^\d]/g, '');
  if (!digitsOnly) return '';

  // Normalize +8801XXXXXXXXX or 8801XXXXXXXXX -> 01XXXXXXXXX when standard 13-digit BD format
  if (digitsOnly.startsWith('8801') && digitsOnly.length === 13) {
    return '0' + digitsOnly.slice(3);
  }
  if (hasPlus) {
    return '+' + digitsOnly;
  }
  return digitsOnly;
}

export function normalizeAmount(raw: string): string {
  if (!raw) return '';
  const ascii = bengaliToAsciiDigits(raw).trim();
  const cleaned = ascii.replace(/[^\d.,]/g, '');
  return cleaned;
}

export function normalizeItemQuantity(raw: string): string {
  if (!raw) return '';
  return bengaliToAsciiDigits(raw).replace(/\s+/g, ' ').trim();
}

export function normalizeDateText(raw: string): string {
  if (!raw) return '';
  return bengaliToAsciiDigits(raw).replace(/\s+/g, ' ').trim();
}

export function computeRecordQuality(record: {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
}): RecordQuality {
  const hasCustomerCore =
    record.customerName.trim().length > 0 &&
    record.customerPhone.trim().length >= 7 &&
    record.customerAddress.trim().length > 0;
  const hasSenderCore =
    record.senderName.trim().length > 0 &&
    (record.senderPhone.trim().length >= 7 || record.senderAddress.trim().length > 0);

  return hasCustomerCore && hasSenderCore ? 'complete' : 'needs_review';
}

export function sanitizeExtractedRecord(
  raw: RawExtractionPayload,
  meta?: {
    id?: string;
    fileName?: string;
    previewDataUrl?: string;
    extractedAt?: string;
  }
): ExtractedContactRecord {
  const cleanText = (val?: string) => (val ?? '').replace(/\s+/g, ' ').trim();

  const customerName = cleanText(raw.customerName);
  const customerPhone = normalizePhoneNumber(raw.customerPhone ?? '');
  const customerAddress = cleanText(raw.customerAddress);
  const senderName = cleanText(raw.senderName);
  const senderPhone = normalizePhoneNumber(raw.senderPhone ?? '');
  const senderAddress = cleanText(raw.senderAddress);

  const quality = computeRecordQuality({
    customerName,
    customerPhone,
    customerAddress,
    senderName,
    senderPhone,
    senderAddress,
  });

  const orderedItems = cleanText(raw.orderedItems);
  const itemQuantity = normalizeItemQuantity(raw.itemQuantity ?? '');
  const orderDate = normalizeDateText(raw.orderDate ?? '');
  const deliveryDate = normalizeDateText(raw.deliveryDate ?? '');
  const productNote = cleanText(raw.productNote);

  return {
    id: meta?.id ?? `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    customerName,
    customerPhone,
    customerAddress,
    senderName,
    senderPhone,
    senderAddress,
    orderedItems,
    itemQuantity,
    orderDate,
    deliveryDate,
    productNote,
    codAmount: normalizeAmount(raw.codAmount ?? ''),
    invoiceNo: cleanText(raw.invoiceNo),
    sourceFileName: meta?.fileName ?? 'Manual Entry',
    extractedAt: meta?.extractedAt ?? new Date().toISOString(),
    quality,
    previewDataUrl: meta?.previewDataUrl,
  };
}

export function detectDuplicateCustomerPhones(records: ExtractedContactRecord[]): Set<string> {
  const counts = new Map<string, number>();
  for (const r of records) {
    const phone = normalizePhoneNumber(r.customerPhone);
    if (!phone) continue;
    counts.set(phone, (counts.get(phone) ?? 0) + 1);
  }
  const duplicates = new Set<string>();
  for (const [phone, count] of counts.entries()) {
    if (count > 1) duplicates.add(phone);
  }
  return duplicates;
}

export function filterRecords(
  records: ExtractedContactRecord[],
  query: string,
  filterMode: 'all' | 'complete' | 'needs_review'
): ExtractedContactRecord[] {
  const q = query.trim().toLowerCase();
  const qAscii = bengaliToAsciiDigits(q);

  return records.filter((rec) => {
    if (filterMode !== 'all' && rec.quality !== filterMode) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      rec.customerName,
      rec.customerPhone,
      rec.customerAddress,
      rec.senderName,
      rec.senderPhone,
      rec.senderAddress,
      rec.orderedItems,
      rec.itemQuantity,
      rec.orderDate,
      rec.deliveryDate,
      rec.productNote,
      rec.invoiceNo,
      rec.sourceFileName,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q) || haystack.includes(qAscii);
  });
}

export function getExcelColumnHeaders(lang: Language) {
  if (lang === 'bn') {
    return {
      sl: 'ক্রমিক',
      customerName: 'কাস্টমারের নাম',
      customerPhone: 'কাস্টমারের ফোন',
      customerAddress: 'কাস্টমারের ঠিকানা',
      senderName: 'প্রেরকের নাম (যিনি পাঠাবেন)',
      senderPhone: 'প্রেরকের ফোন',
      senderAddress: 'প্রেরকের ঠিকানা',
      orderedItems: 'অর্ডারকৃত আইটেম / জিনিস',
      itemQuantity: 'মোট পরিমাণ',
      orderDate: 'অর্ডারের তারিখ',
      deliveryDate: 'ডেলিভারির তারিখ',
      productNote: 'ডেলিভারি নোট',
      codAmount: 'টাকা / COD',
      invoiceNo: 'ইনভয়েস নং',
      sourceFile: 'ফাইলের নাম',
      extractedDate: 'এন্ট্রির তারিখ',
    };
  }
  return {
    sl: 'SL',
    customerName: 'Customer Name',
    customerPhone: 'Customer Phone',
    customerAddress: 'Customer Address',
    senderName: 'Sender Name',
    senderPhone: 'Sender Phone',
    senderAddress: 'Sender Address',
    orderedItems: 'Ordered Items',
    itemQuantity: 'Qty',
    orderDate: 'Order Date',
    deliveryDate: 'Delivery Date',
    productNote: 'Delivery Note',
    codAmount: 'Amount / COD',
    invoiceNo: 'Invoice / Ref',
    sourceFile: 'Source Document',
    extractedDate: 'Entry Date',
  };
}

export interface ExportSheetOptions {
  includeItems?: boolean;
  includeDates?: boolean;
}

export function buildExcelWorkbook(
  records: ExtractedContactRecord[],
  lang: Language,
  options: ExportSheetOptions = {}
): XLSX.WorkBook {
  const includeItems = options.includeItems ?? true;
  const includeDates = options.includeDates ?? true;
  const h = getExcelColumnHeaders(lang);

  const rows = records.map((rec, index) => {
    const baseRow: Record<string, string | number> = {
      [h.sl]: index + 1,
      [h.customerName]: rec.customerName || '-',
      [h.customerPhone]: rec.customerPhone || '-',
      [h.customerAddress]: rec.customerAddress || '-',
      [h.senderName]: rec.senderName || '-',
      [h.senderPhone]: rec.senderPhone || '-',
      [h.senderAddress]: rec.senderAddress || '-',
    };

    if (includeItems) {
      baseRow[h.orderedItems] = rec.orderedItems || rec.productNote || '-';
      baseRow[h.itemQuantity] = rec.itemQuantity || '-';
    }

    if (includeDates) {
      baseRow[h.orderDate] = rec.orderDate || '-';
      baseRow[h.deliveryDate] = rec.deliveryDate || '-';
    }

    baseRow[h.codAmount] = rec.codAmount
      ? Number(rec.codAmount.replace(/,/g, '')) || rec.codAmount
      : '-';
    baseRow[h.productNote] = rec.productNote || '-';
    baseRow[h.invoiceNo] = rec.invoiceNo || '-';
    baseRow[h.sourceFile] = rec.sourceFileName || '-';
    baseRow[h.extractedDate] = rec.extractedAt ? rec.extractedAt.slice(0, 10) : '-';

    return baseRow;
  });

  const dataSheet = XLSX.utils.json_to_sheet(rows);
  dataSheet['!cols'] = [
    { wch: 6 },  // SL
    { wch: 22 }, // Customer Name
    { wch: 16 }, // Customer Phone
    { wch: 36 }, // Customer Address
    { wch: 22 }, // Sender Name
    { wch: 16 }, // Sender Phone
    { wch: 34 }, // Sender Address
    ...(includeItems ? [{ wch: 32 }, { wch: 12 }] : []), // Ordered Items & Qty
    ...(includeDates ? [{ wch: 15 }, { wch: 15 }] : []), // Order Date & Delivery Date
    { wch: 13 }, // COD
    { wch: 22 }, // Delivery Note
    { wch: 15 }, // Invoice
    { wch: 20 }, // Source File
    { wch: 13 }, // Entry Date
  ];

  const uniqueCustomers = new Set(
    records.map((r) => r.customerPhone || r.customerName).filter(Boolean)
  ).size;
  const uniqueSenders = new Set(
    records.map((r) => r.senderPhone || r.senderName).filter(Boolean)
  ).size;
  const rowsWithItems = records.filter((r) => (r.orderedItems || r.productNote).trim().length > 0).length;
  const totalCod = records.reduce((acc, r) => {
    const n = Number((r.codAmount || '').replace(/,/g, ''));
    return Number.isFinite(n) ? acc + n : acc;
  }, 0);

  const summaryRows =
    lang === 'bn'
      ? [
          { 'তথ্য': 'মোট ডকুমেন্ট / সারি', 'মান': records.length },
          { 'তথ্য': 'স্বতন্ত্র কাস্টমার', 'মান': uniqueCustomers },
          { 'তথ্য': 'স্বতন্ত্র প্রেরক', 'মান': uniqueSenders },
          { 'তথ্য': 'আইটেমসহ অর্ডার', 'মান': rowsWithItems },
          { 'তথ্য': 'মোট COD / টাকা', 'মান': totalCod },
          { 'তথ্য': 'তৈরির তারিখ', 'মান': new Date().toISOString().slice(0, 10) },
        ]
      : [
          { Metric: 'Total Documents / Rows', Value: records.length },
          { Metric: 'Unique Customers', Value: uniqueCustomers },
          { Metric: 'Unique Senders', Value: uniqueSenders },
          { Metric: 'Orders with Items', Value: rowsWithItems },
          { Metric: 'Total Amount / COD', Value: totalCod },
          { Metric: 'Exported Date', Value: new Date().toISOString().slice(0, 10) },
        ];

  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 26 }, { wch: 18 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    wb,
    dataSheet,
    lang === 'bn' ? 'কাস্টমার ও প্রেরক শীট' : 'Customer & Sender Data'
  );
  XLSX.utils.book_append_sheet(wb, summarySheet, lang === 'bn' ? 'সারসংক্ষেপ' : 'Summary');
  return wb;
}

export function recordsToTsv(
  records: ExtractedContactRecord[],
  lang: Language,
  options: ExportSheetOptions = {}
): string {
  const includeItems = options.includeItems ?? true;
  const includeDates = options.includeDates ?? true;
  const h = getExcelColumnHeaders(lang);
  const headers = [
    h.sl,
    h.customerName,
    h.customerPhone,
    h.customerAddress,
    h.senderName,
    h.senderPhone,
    h.senderAddress,
    ...(includeItems ? [h.orderedItems, h.itemQuantity] : []),
    ...(includeDates ? [h.orderDate, h.deliveryDate] : []),
    h.codAmount,
    h.productNote,
    h.invoiceNo,
  ];
  const sanitizeCell = (v: string | number) =>
    String(v ?? '').replace(/[\t\r\n]+/g, ' ').trim();

  const lines = [headers.join('\t')];
  records.forEach((r, idx) => {
    lines.push(
      [
        idx + 1,
        r.customerName,
        r.customerPhone,
        r.customerAddress,
        r.senderName,
        r.senderPhone,
        r.senderAddress,
        ...(includeItems ? [r.orderedItems || r.productNote, r.itemQuantity] : []),
        ...(includeDates ? [r.orderDate, r.deliveryDate] : []),
        r.codAmount,
        r.productNote,
        r.invoiceNo,
      ]
        .map(sanitizeCell)
        .join('\t')
    );
  });
  return lines.join('\n');
}
