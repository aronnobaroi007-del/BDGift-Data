import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ExtractedContactRecord, Language } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';

interface RecordDetailModalProps {
  lang: Language;
  record: ExtractedContactRecord | null;
  onClose: () => void;
  onSave: (updated: ExtractedContactRecord) => void;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({
  lang,
  record,
  onClose,
  onSave,
}) => {
  const t = TRANSLATIONS[lang];
  const [draft, setDraft] = useState<ExtractedContactRecord | null>(record);

  useEffect(() => {
    setDraft(record);
  }, [record]);

  if (!record || !draft) return null;

  const update = (field: keyof ExtractedContactRecord, value: string) => {
    setDraft((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspect-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <h2 id="inspect-modal-title" className="text-base font-semibold text-slate-900">
            {t.modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 overflow-y-auto divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Original Photo Preview */}
          <div className="bg-slate-50 p-4 sm:p-5 flex flex-col justify-between gap-3">
            {draft.previewDataUrl ? (
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <img
                  src={draft.previewDataUrl}
                  alt={draft.sourceFileName}
                  referrerPolicy="no-referrer"
                  className="max-h-[420px] w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex min-h-[240px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
                {t.noPreviewMsg}
              </div>
            )}
            <div className="text-xs text-slate-500">
              {t.sourceLabel}: <span className="font-medium text-slate-700">{draft.sourceFileName}</span>
            </div>
          </div>

          {/* Structured Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSave(draft);
            }}
            className="p-4 sm:p-5 space-y-5"
          >
            <fieldset className="space-y-3">
              <legend className="text-xs font-semibold text-teal-800">{t.customerSection}</legend>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colCustomerName}
                </label>
                <input
                  type="text"
                  value={draft.customerName}
                  onChange={(e) => update('customerName', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colCustomerPhone}
                </label>
                <input
                  type="text"
                  value={draft.customerPhone}
                  onChange={(e) => update('customerPhone', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colCustomerAddress}
                </label>
                <textarea
                  rows={2}
                  value={draft.customerAddress}
                  onChange={(e) => update('customerAddress', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
            </fieldset>

            <fieldset className="space-y-3 border-t border-slate-200 pt-4">
              <legend className="text-xs font-semibold text-amber-900">{t.senderSection}</legend>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colSenderName}
                </label>
                <input
                  type="text"
                  value={draft.senderName}
                  onChange={(e) => update('senderName', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colSenderPhone}
                </label>
                <input
                  type="text"
                  value={draft.senderPhone}
                  onChange={(e) => update('senderPhone', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colSenderAddress}
                </label>
                <textarea
                  rows={2}
                  value={draft.senderAddress}
                  onChange={(e) => update('senderAddress', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
            </fieldset>

            <fieldset className="space-y-3 border-t border-slate-200 pt-4">
              <legend className="text-xs font-semibold text-indigo-900">{t.extraSection}</legend>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colOrderedItems}
                </label>
                <textarea
                  rows={2}
                  placeholder={t.orderedItemsPlaceholder}
                  value={draft.orderedItems}
                  onChange={(e) => update('orderedItems', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-700 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.colOrderDate}
                  </label>
                  <input
                    type="text"
                    placeholder={t.datePlaceholder}
                    value={draft.orderDate}
                    onChange={(e) => update('orderDate', e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-700 focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.colDeliveryDate}
                  </label>
                  <input
                    type="text"
                    placeholder={t.datePlaceholder}
                    value={draft.deliveryDate}
                    onChange={(e) => update('deliveryDate', e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-700 focus:outline-none tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.colItemQty}
                  </label>
                  <input
                    type="text"
                    value={draft.itemQuantity}
                    onChange={(e) => update('itemQuantity', e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-700 focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.colCod}
                  </label>
                  <input
                    type="text"
                    value={draft.codAmount}
                    onChange={(e) => update('codAmount', e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.invoiceLabel}
                  </label>
                  <input
                    type="text"
                    value={draft.invoiceNo}
                    onChange={(e) => update('invoiceNo', e.target.value)}
                    className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.colProductNote}
                </label>
                <input
                  type="text"
                  value={draft.productNote}
                  onChange={(e) => update('productNote', e.target.value)}
                  className="w-full min-h-[40px] rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
            </fieldset>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {t.closeBtn}
              </button>
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800 cursor-pointer"
              >
                {t.saveChangesBtn}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
