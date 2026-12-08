import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import {
  bengaliToAsciiDigits,
  normalizePhoneNumber,
  sanitizeExtractedRecord,
  detectDuplicateCustomerPhones,
  filterRecords,
  buildExcelWorkbook,
  recordsToTsv,
} from './documentLogic';

test('bengaliToAsciiDigits converts Bengali numerals accurately', () => {
  assert.equal(bengaliToAsciiDigits('০১৭১২-৩৪৫৬৭৮'), '01712-345678');
  assert.equal(bengaliToAsciiDigits('৳১,২৫০'), '৳1,250');
});

test('normalizePhoneNumber strips separators and normalizes +880 BD numbers', () => {
  assert.equal(normalizePhoneNumber('+880 1712-345678'), '01712345678');
  assert.equal(normalizePhoneNumber('8801811223344'), '01811223344');
  assert.equal(normalizePhoneNumber('০১৯১১-২২৩৩৪৪'), '01911223344');
  assert.equal(normalizePhoneNumber('+1 (415) 555-0199'), '+14155550199');
});

test('sanitizeExtractedRecord cleans fields and marks completeness quality', () => {
  const completeRec = sanitizeExtractedRecord({
    customerName: '  Rahim   Uddin ',
    customerPhone: '০১৭১১-০০১১২২',
    customerAddress: 'House 12, Road 4, Dhanmondi, Dhaka',
    senderName: 'Dhaka Craft Hub',
    senderPhone: '01812-334455',
    senderAddress: 'Mirpur 10, Dhaka',
    orderedItems: '  Gift Box x2,  Perfume x1 ',
    itemQuantity: '৩টি',
    orderDate: '০৮/১২/২০২৬',
    deliveryDate: '১০/১২/২০২৬',
    codAmount: '৳১,৫০০',
  });
  assert.equal(completeRec.customerName, 'Rahim Uddin');
  assert.equal(completeRec.customerPhone, '01711001122');
  assert.equal(completeRec.orderedItems, 'Gift Box x2, Perfume x1');
  assert.equal(completeRec.itemQuantity, '3টি');
  assert.equal(completeRec.orderDate, '08/12/2026');
  assert.equal(completeRec.deliveryDate, '10/12/2026');
  assert.equal(completeRec.codAmount, '1,500');
  assert.equal(completeRec.quality, 'complete');

  const incompleteRec = sanitizeExtractedRecord({
    customerName: 'Karim',
    customerPhone: '017',
    customerAddress: '',
    senderName: '',
  });
  assert.equal(incompleteRec.quality, 'needs_review');
});

test('detectDuplicateCustomerPhones flags repeated customer numbers', () => {
  const r1 = sanitizeExtractedRecord({ customerPhone: '01711-111111' });
  const r2 = sanitizeExtractedRecord({ customerPhone: '+8801711111111' });
  const r3 = sanitizeExtractedRecord({ customerPhone: '01822222222' });
  const dupes = detectDuplicateCustomerPhones([r1, r2, r3]);
  assert.equal(dupes.has('01711111111'), true);
  assert.equal(dupes.has('01822222222'), false);
});

test('filterRecords filters by text query (including ordered items and dates) and quality status', () => {
  const r1 = sanitizeExtractedRecord({
    customerName: 'Nadia Islam',
    customerPhone: '01712345678',
    customerAddress: 'Banani, Dhaka',
    senderName: 'Style Store',
    senderPhone: '01911111111',
    orderedItems: 'Chocolate Hamper x2, Rose Bouquet x1',
    orderDate: '08/12/2026',
    deliveryDate: '10/12/2026',
  });
  const r2 = sanitizeExtractedRecord({
    customerName: 'Tanvir Ahmed',
    customerPhone: '016',
    customerAddress: 'Sylhet',
    senderName: 'Tea Shop',
    orderedItems: 'Green Tea Tin',
    orderDate: '09/12/2026',
  });

  assert.equal(filterRecords([r1, r2], '', 'complete').length, 1);
  assert.equal(filterRecords([r1, r2], '', 'needs_review').length, 1);
  assert.equal(filterRecords([r1, r2], 'sylhet', 'all').length, 1);
  assert.equal(filterRecords([r1, r2], '0171234', 'all').length, 1);
  assert.equal(filterRecords([r1, r2], 'chocolate hamper', 'all').length, 1);
  assert.equal(filterRecords([r1, r2], '10/12/2026', 'all').length, 1);
});

test('buildExcelWorkbook creates Customer, Sender, Ordered Items, and Date columns and supports toggles', () => {
  const rec = sanitizeExtractedRecord({
    customerName: 'Farhana Yasmin',
    customerPhone: '01755667788',
    customerAddress: 'Uttara Sector 7, Dhaka',
    senderName: 'Padma Traders',
    senderPhone: '01844556677',
    senderAddress: 'Motijheel, Dhaka',
    orderedItems: 'Cotton Sharee x2, Gift Box x1',
    itemQuantity: '3',
    orderDate: '08/12/2026',
    deliveryDate: '11/12/2026',
    productNote: 'Gift wrap',
    codAmount: '2400',
    invoiceNo: 'INV-902',
  });

  const wb = buildExcelWorkbook([rec], 'en', { includeItems: true, includeDates: true });
  assert.deepEqual(wb.SheetNames, ['Customer & Sender Data', 'Summary']);

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wb.Sheets['Customer & Sender Data']
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0]['Customer Name'], 'Farhana Yasmin');
  assert.equal(rows[0]['Customer Phone'], '01755667788');
  assert.equal(rows[0]['Customer Address'], 'Uttara Sector 7, Dhaka');
  assert.equal(rows[0]['Sender Name'], 'Padma Traders');
  assert.equal(rows[0]['Sender Phone'], '01844556677');
  assert.equal(rows[0]['Sender Address'], 'Motijheel, Dhaka');
  assert.equal(rows[0]['Ordered Items'], 'Cotton Sharee x2, Gift Box x1');
  assert.equal(rows[0]['Qty'], '3');
  assert.equal(rows[0]['Order Date'], '08/12/2026');
  assert.equal(rows[0]['Delivery Date'], '11/12/2026');
  assert.equal(rows[0]['Amount / COD'], 2400);

  const wbNoExtras = buildExcelWorkbook([rec], 'en', { includeItems: false, includeDates: false });
  const rowsNoExtras = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wbNoExtras.Sheets['Customer & Sender Data']
  );
  assert.equal('Ordered Items' in rowsNoExtras[0], false);
  assert.equal('Qty' in rowsNoExtras[0], false);
  assert.equal('Order Date' in rowsNoExtras[0], false);
  assert.equal('Delivery Date' in rowsNoExtras[0], false);
});

test('recordsToTsv outputs tab-separated columns without newlines inside cells and respects toggles', () => {
  const rec = sanitizeExtractedRecord({
    customerName: 'Arif Hasan',
    customerPhone: '01700001111',
    customerAddress: 'Line 1\nLine 2, Chattogram',
    senderName: 'Bay Logistics',
    senderPhone: '01800002222',
    senderAddress: 'Agrabad',
    orderedItems: 'Watch x1\nWallet x1',
    itemQuantity: '2',
    orderDate: '08/12/2026',
    deliveryDate: '10/12/2026',
  });
  const tsv = recordsToTsv([rec], 'en', { includeItems: true, includeDates: true });
  const lines = tsv.split('\n');
  assert.equal(lines.length, 2);
  assert.equal(lines[1].split('\t')[1], 'Arif Hasan');
  assert.equal(lines[1].split('\t')[3], 'Line 1 Line 2, Chattogram');
  assert.equal(lines[1].split('\t')[7], 'Watch x1 Wallet x1');
  assert.equal(lines[1].split('\t')[8], '2');
  assert.equal(lines[1].split('\t')[9], '08/12/2026');
  assert.equal(lines[1].split('\t')[10], '10/12/2026');

  const tsvWithoutExtras = recordsToTsv([rec], 'en', { includeItems: false, includeDates: false });
  assert.equal(tsvWithoutExtras.split('\n')[0].includes('Ordered Items'), false);
  assert.equal(tsvWithoutExtras.split('\n')[0].includes('Order Date'), false);
  assert.equal(tsvWithoutExtras.split('\n')[0].includes('Delivery Date'), false);
});
