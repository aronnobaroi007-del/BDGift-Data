import React, { useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  Download,
  Eye,
  Package,
  Plus,
  Search,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import type { ExtractedContactRecord, Language } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';
import { detectDuplicateCustomerPhones } from '../utils/documentLogic';

interface SpreadsheetTableProps {
  lang: Language;
  records: ExtractedContactRecord[];
  filteredRecords: ExtractedContactRecord[];
  searchQuery: string;
  filterMode: 'all' | 'complete' | 'needs_review';
  includeItems: boolean;
  includeDates: boolean;
  isProcessing?: boolean;
  onSearchChange: (q: string) => void;
  onFilterChange: (mode: 'all' | 'complete' | 'needs_review') => void;
  onToggleIncludeItems: () => void;
  onToggleIncludeDates: () => void;
  onUpdateField: (id: string, field: keyof ExtractedContactRecord, value: string) => void;
  onDeleteRecord: (id: string) => void;
  onInspectRecord: (record: ExtractedContactRecord) => void;
  onAddBlankRow: () => void;
  onClearAll: () => void;
  onCopyTsv: () => Promise<void>;
  onExportExcel: () => void;
}

export const SpreadsheetTable: React.FC<SpreadsheetTableProps> = ({
  lang,
  records,
  filteredRecords,
  searchQuery,
  filterMode,
  includeItems,
  includeDates,
  isProcessing = false,
  onSearchChange,
  onFilterChange,
  onToggleIncludeItems,
  onToggleIncludeDates,
  onUpdateField,
  onDeleteRecord,
  onInspectRecord,
  onAddBlankRow,
  onClearAll,
  onCopyTsv,
  onExportExcel,
}) => {
  const t = TRANSLATIONS[lang];
  const [copied, setCopied] = useState(false);
  const duplicatePhones = detectDuplicateCustomerPhones(records);

  const handleCopy = async () => {
    await onCopyTsv();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section
      id="sheet"
      aria-labelledby="sheet-heading"
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      {/* Toolbar Header */}
      <div className="border-b border-slate-200 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h2 id="sheet-heading" className="text-base sm:text-lg font-semibold text-slate-900">
              {t.sheetTitle}
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {filteredRecords.length} / {records.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAddBlankRow}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.addRowBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={filteredRecords.length === 0}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? t.copiedFeedback : t.copySheetBtn}</span>
            </button>

            <button
              type="button"
              onClick={onExportExcel}
              disabled={records.length === 0}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-teal-700/30 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100/70 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.exportExcelBtn}</span>
            </button>

            {records.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.clearAllBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Search + Segmented Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              role="switch"
              aria-checked={includeItems}
              onClick={onToggleIncludeItems}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                includeItems
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100/70'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.toggleItemsLabel}</span>
              <span
                className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                  includeItems ? 'bg-indigo-700 justify-end' : 'bg-slate-300 justify-start'
                }`}
                aria-hidden="true"
              >
                <span className="h-3 w-3 rounded-full bg-white shadow-xs" />
              </span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={includeDates}
              onClick={onToggleIncludeDates}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                includeDates
                  ? 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100/70'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.toggleDatesLabel}</span>
              <span
                className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                  includeDates ? 'bg-sky-700 justify-end' : 'bg-slate-300 justify-start'
                }`}
                aria-hidden="true"
              >
                <span className="h-3 w-3 rounded-full bg-white shadow-xs" />
              </span>
            </button>

            <div
              role="group"
              aria-label="Filter rows"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(
                [
                  ['all', t.filterAll],
                  ['complete', t.filterComplete],
                  ['needs_review', t.filterReview],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onFilterChange(mode)}
                  className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterMode === mode
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Processing / Empty State */}
      {isProcessing && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-slate-200 bg-teal-50/50 px-5 py-3 text-xs font-medium text-teal-800"
        >
          {t.processingStatus}
        </div>
      )}
      {records.length === 0 && !isProcessing ? (
        <div className="px-6 py-14 text-center max-w-md mx-auto space-y-2">
          <p className="text-base font-semibold text-slate-900">{t.emptyTitle}</p>
          <p className="text-sm text-slate-500 leading-relaxed">{t.emptyBody}</p>
        </div>
      ) : records.length === 0 && isProcessing ? (
        <div className="p-5 space-y-2.5">
          <div className="h-10 rounded-lg bg-slate-100 animate-pulse" />
          <div className="h-10 rounded-lg bg-slate-100 animate-pulse" />
        </div>
      ) : (
        <>
          {/* Desktop High-Density Editable Spreadsheet */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-600">
                  <th className="w-10 px-3 py-2.5 text-center border-r border-slate-200">
                    {t.colSl}
                  </th>
                  <th
                    colSpan={3}
                    className="px-3 py-2 text-teal-800 bg-teal-50/70 border-r border-slate-200"
                  >
                    {t.customerSection}
                  </th>
                  <th
                    colSpan={3}
                    className="px-3 py-2 text-amber-900 bg-amber-50/70 border-r border-slate-200"
                  >
                    {t.senderSection}
                  </th>
                  <th
                    colSpan={3 + (includeItems ? 2 : 0) + (includeDates ? 2 : 0)}
                    className="px-3 py-2 text-indigo-900 bg-indigo-50/70"
                  >
                    {t.extraSection}
                  </th>
                </tr>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-700">
                  <th className="w-8 px-2 py-2 text-center border-r border-slate-200">{t.colSl}</th>
                  <th className="min-w-[100px] px-2 py-2 border-r border-slate-100">{t.colCustomerName}</th>
                  <th className="min-w-[96px] px-2 py-2 border-r border-slate-100">{t.colCustomerPhone}</th>
                  <th className="min-w-[120px] px-2 py-2 border-r border-slate-200">{t.colCustomerAddress}</th>
                  <th className="min-w-[100px] px-2 py-2 border-r border-slate-100">{t.colSenderName}</th>
                  <th className="min-w-[96px] px-2 py-2 border-r border-slate-100">{t.colSenderPhone}</th>
                  <th className="min-w-[118px] px-2 py-2 border-r border-slate-200">{t.colSenderAddress}</th>
                  {includeItems && (
                    <>
                      <th className="min-w-[144px] px-2 py-2 border-r border-slate-100">
                        {t.colOrderedItems}
                      </th>
                      <th className="min-w-[50px] px-2 py-2 text-center border-r border-slate-100">
                        {t.colItemQty}
                      </th>
                    </>
                  )}
                  {includeDates && (
                    <>
                      <th className="min-w-[90px] px-2 py-2 border-r border-slate-100">
                        {t.colOrderDate}
                      </th>
                      <th className="min-w-[90px] px-2 py-2 border-r border-slate-100">
                        {t.colDeliveryDate}
                      </th>
                    </>
                  )}
                  <th className="min-w-[70px] px-2 py-2 text-right border-r border-slate-100">{t.colCod}</th>
                  <th className="min-w-[70px] px-2 py-2 border-r border-slate-100">{t.colStatus}</th>
                  <th className="w-[66px] px-2 py-2 text-right">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRecords.map((rec, idx) => {
                  const isDupe = rec.customerPhone && duplicatePhones.has(rec.customerPhone);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-3 py-2 text-center font-mono text-slate-500 border-r border-slate-200 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="p-1 border-r border-slate-100">
                        <input
                          type="text"
                          aria-label={`${t.colCustomerName} #${idx + 1}`}
                          value={rec.customerName}
                          onChange={(e) => onUpdateField(rec.id, 'customerName', e.target.value)}
                          className="w-full rounded px-2 py-1.5 text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-100">
                        <div className="space-y-0.5">
                          <input
                            type="text"
                            aria-label={`${t.colCustomerPhone} #${idx + 1}`}
                            value={rec.customerPhone}
                            onChange={(e) => onUpdateField(rec.id, 'customerPhone', e.target.value)}
                            className="w-full rounded px-2 py-1.5 font-mono text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700 tabular-nums"
                          />
                          {isDupe && (
                            <div className="px-2 text-[10px] font-medium text-amber-700">
                              {t.duplicatePhoneTag}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="text"
                          aria-label={`${t.colCustomerAddress} #${idx + 1}`}
                          value={rec.customerAddress}
                          onChange={(e) => onUpdateField(rec.id, 'customerAddress', e.target.value)}
                          className="w-full rounded px-2 py-1.5 text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-100">
                        <input
                          type="text"
                          aria-label={`${t.colSenderName} #${idx + 1}`}
                          value={rec.senderName}
                          onChange={(e) => onUpdateField(rec.id, 'senderName', e.target.value)}
                          className="w-full rounded px-2 py-1.5 text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-100">
                        <input
                          type="text"
                          aria-label={`${t.colSenderPhone} #${idx + 1}`}
                          value={rec.senderPhone}
                          onChange={(e) => onUpdateField(rec.id, 'senderPhone', e.target.value)}
                          className="w-full rounded px-2 py-1.5 font-mono text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700 tabular-nums"
                        />
                      </td>
                      <td className="p-1 border-r border-slate-200">
                        <input
                          type="text"
                          aria-label={`${t.colSenderAddress} #${idx + 1}`}
                          value={rec.senderAddress}
                          onChange={(e) => onUpdateField(rec.id, 'senderAddress', e.target.value)}
                          className="w-full rounded px-2 py-1.5 text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700"
                        />
                      </td>
                      {includeItems && (
                        <>
                          <td className="p-1 border-r border-slate-100">
                            <input
                              type="text"
                              aria-label={`${t.colOrderedItems} #${idx + 1}`}
                              placeholder={t.orderedItemsPlaceholder}
                              value={rec.orderedItems || rec.productNote}
                              onChange={(e) => onUpdateField(rec.id, 'orderedItems', e.target.value)}
                              className="w-full rounded px-2 py-1.5 text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-indigo-700"
                            />
                          </td>
                          <td className="p-1 border-r border-slate-100">
                            <input
                              type="text"
                              aria-label={`${t.colItemQty} #${idx + 1}`}
                              value={rec.itemQuantity}
                              onChange={(e) => onUpdateField(rec.id, 'itemQuantity', e.target.value)}
                              className="w-full rounded px-2 py-1.5 text-center font-mono text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-indigo-700 tabular-nums"
                            />
                          </td>
                        </>
                      )}
                      {includeDates && (
                        <>
                          <td className="p-1 border-r border-slate-100">
                            <input
                              type="text"
                              aria-label={`${t.colOrderDate} #${idx + 1}`}
                              placeholder={t.datePlaceholder}
                              value={rec.orderDate}
                              onChange={(e) => onUpdateField(rec.id, 'orderDate', e.target.value)}
                              className="w-full rounded px-2 py-1.5 font-mono text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-sky-700 tabular-nums"
                            />
                          </td>
                          <td className="p-1 border-r border-slate-100">
                            <input
                              type="text"
                              aria-label={`${t.colDeliveryDate} #${idx + 1}`}
                              placeholder={t.datePlaceholder}
                              value={rec.deliveryDate}
                              onChange={(e) => onUpdateField(rec.id, 'deliveryDate', e.target.value)}
                              className="w-full rounded px-2 py-1.5 font-mono text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-sky-700 tabular-nums"
                            />
                          </td>
                        </>
                      )}
                      <td className="p-1 border-r border-slate-100">
                        <input
                          type="text"
                          aria-label={`${t.colCod} #${idx + 1}`}
                          value={rec.codAmount}
                          onChange={(e) => onUpdateField(rec.id, 'codAmount', e.target.value)}
                          className="w-full rounded px-2 py-1.5 text-right font-mono text-xs text-slate-900 bg-transparent hover:bg-white focus:bg-white focus:outline-1 focus:outline-teal-700 tabular-nums"
                        />
                      </td>
                      <td className="px-2.5 py-2 border-r border-slate-100 whitespace-nowrap">
                        {rec.quality === 'complete' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {t.statusComplete}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {t.statusReview}
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-1.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onInspectRecord(rec)}
                            aria-label={`${t.inspectBtn} ${rec.customerName || idx + 1}`}
                            title={t.inspectBtn}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            aria-label={`${t.deleteBtn} ${rec.customerName || idx + 1}`}
                            title={t.deleteBtn}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (Touch-First ≥44px targets) */}
          <div className="md:hidden divide-y divide-slate-200">
            {filteredRecords.map((rec, idx) => (
              <article key={rec.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">#{idx + 1}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {rec.quality === 'complete' ? t.statusComplete : t.statusReview}
                      </span>
                      {rec.codAmount && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {rec.codAmount}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-slate-900">
                      {rec.customerName || '—'}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onInspectRecord(rec)}
                      aria-label={`${t.inspectBtn} ${rec.customerName || idx + 1}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecord(rec.id)}
                      aria-label={`${t.deleteBtn} ${rec.customerName || idx + 1}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 text-xs">
                  <div className="rounded-lg bg-slate-50 px-3 py-2">
                    <div className="font-semibold text-teal-800">{t.customerSection}</div>
                    <div className="mt-1 font-mono text-slate-900 tabular-nums">
                      {rec.customerPhone || '—'}
                    </div>
                    <div className="mt-0.5 text-slate-600">
                      {rec.customerAddress || '—'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-3 py-2">
                    <div className="font-semibold text-amber-900">{t.senderSection}</div>
                    <div className="mt-1 font-medium text-slate-900">
                      {rec.senderName || '—'}
                    </div>
                    <div className="mt-0.5 font-mono text-slate-700 tabular-nums">
                      {rec.senderPhone || '—'}
                    </div>
                    <div className="mt-0.5 text-slate-600">
                      {rec.senderAddress || '—'}
                    </div>
                  </div>
                  {includeItems && (
                    <div className="rounded-lg bg-indigo-50/50 px-3 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-indigo-900">{t.colOrderedItems}</span>
                        {rec.itemQuantity && (
                          <span className="font-mono text-[11px] font-medium text-indigo-800 tabular-nums">
                            {t.colItemQty}: {rec.itemQuantity}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-slate-900 leading-relaxed">
                        {rec.orderedItems || rec.productNote || '—'}
                      </div>
                    </div>
                  )}
                  {includeDates && (
                    <div className="grid grid-cols-2 gap-2 rounded-lg bg-sky-50/60 px-3 py-2">
                      <div>
                        <div className="font-semibold text-sky-900">{t.colOrderDate}</div>
                        <div className="mt-0.5 font-mono text-slate-900 tabular-nums">
                          {rec.orderDate || '—'}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-sky-900">{t.colDeliveryDate}</div>
                        <div className="mt-0.5 font-mono text-slate-900 tabular-nums">
                          {rec.deliveryDate || '—'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
};
