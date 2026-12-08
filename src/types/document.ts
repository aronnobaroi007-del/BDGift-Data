export type Language = 'bn' | 'en';

export type RecordQuality = 'complete' | 'needs_review';

export interface ExtractedContactRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  orderedItems: string;
  itemQuantity: string;
  orderDate: string;
  deliveryDate: string;
  productNote: string;
  codAmount: string;
  invoiceNo: string;
  sourceFileName: string;
  extractedAt: string;
  quality: RecordQuality;
  previewDataUrl?: string;
}

export interface RawExtractionPayload {
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  senderName?: string;
  senderPhone?: string;
  senderAddress?: string;
  orderedItems?: string;
  itemQuantity?: string;
  orderDate?: string;
  deliveryDate?: string;
  productNote?: string;
  codAmount?: string;
  invoiceNo?: string;
}

export interface QueueItem {
  id: string;
  fileName: string;
  status: 'processing' | 'done' | 'error';
  errorMessage?: string;
}
