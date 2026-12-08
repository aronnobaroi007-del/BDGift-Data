import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { UploadZone } from './components/UploadZone';
import { SpreadsheetTable } from './components/SpreadsheetTable';
import { RecordDetailModal } from './components/RecordDetailModal';
import { PWAInstallModal } from './components/PWAInstallModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { TRANSLATIONS } from './i18n/translations';
import type { ExtractedContactRecord, Language, QueueItem, RawExtractionPayload } from './types/document';
import {
  buildExcelWorkbook,
  computeRecordQuality,
  filterRecords,
  normalizeAmount,
  normalizeDateText,
  normalizeItemQuantity,
  normalizePhoneNumber,
  recordsToTsv,
  sanitizeExtractedRecord,
} from './utils/documentLogic';
import { createSampleCourierSlipDataUrl } from './utils/sampleDocuments';

const STORAGE_KEY = 'docusheet_records_v1';
const LANG_STORAGE_KEY = 'docusheet_lang_v1';
const INCLUDE_ITEMS_STORAGE_KEY = 'docusheet_include_items_v1';
const INCLUDE_DATES_STORAGE_KEY = 'docusheet_include_dates_v1';

const SUPPORTED_EXT_RE = /\.(jpe?g|png|webp|gif|bmp|heic|heif|pdf)$/i;

function isSupportedDocumentFile(file: File): boolean {
  if (file.type.startsWith('image/') || file.type === 'application/pdf') {
    return true;
  }
  // Many mobile browsers/file managers provide empty file.type for downloaded photos
  if (!file.type && SUPPORTED_EXT_RE.test(file.name)) {
    return true;
  }
  return SUPPORTED_EXT_RE.test(file.name);
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

async function fileToOptimizedDataUrl(file: File, maxDimension = 1400): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (isPdf) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve(rawDataUrl);
    img.onload = () => {
      const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      // White background prevents transparent PNGs from turning black in JPEG
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve(canvas.toDataURL('image/jpeg', 0.84));
    };
    img.src = rawDataUrl;
  });
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  const [records, setRecords] = useState<ExtractedContactRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item) => ({
        ...item,
        orderedItems:
          typeof item.orderedItems === 'string'
            ? item.orderedItems
            : typeof item.productNote === 'string'
              ? item.productNote
              : '',
        itemQuantity: typeof item.itemQuantity === 'string' ? item.itemQuantity : '',
        orderDate: typeof item.orderDate === 'string' ? item.orderDate : '',
        deliveryDate: typeof item.deliveryDate === 'string' ? item.deliveryDate : '',
      }));
    } catch {
      return [];
    }
  });

  const [includeItems, setIncludeItems] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(INCLUDE_ITEMS_STORAGE_KEY);
      return saved === 'false' ? false : true;
    } catch {
      return true;
    }
  });

  const [includeDates, setIncludeDates] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(INCLUDE_DATES_STORAGE_KEY);
      return saved === 'false' ? false : true;
    } catch {
      return true;
    }
  });

  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [isRunningSample, setIsRunningSample] = useState(false);
  const [isExtractingText, setIsExtractingText] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'complete' | 'needs_review'>('all');
  const [inspectingRecord, setInspectingRecord] = useState<ExtractedContactRecord | null>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'scan' | 'sheet'>('scan');

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage write issues
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(INCLUDE_ITEMS_STORAGE_KEY, String(includeItems));
    } catch {
      // Ignore storage write issues
    }
  }, [includeItems]);

  useEffect(() => {
    try {
      localStorage.setItem(INCLUDE_DATES_STORAGE_KEY, String(includeDates));
    } catch {
      // Ignore storage write issues
    }
  }, [includeDates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Fallback: save without image previews if localStorage quota is exceeded
      try {
        const compact = records.map(({ previewDataUrl: _omit, ...rest }) => rest);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
      } catch {
        // Ignore
      }
    }
  }, [records]);

  const filteredRecords = useMemo(
    () => filterRecords(records, searchQuery, filterMode),
    [records, searchQuery, filterMode]
  );

  const metrics = useMemo(() => {
    const uniqueCustomers = new Set(
      records.map((r) => r.customerPhone || r.customerName).filter(Boolean)
    ).size;
    const uniqueSenders = new Set(
      records.map((r) => r.senderPhone || r.senderName).filter(Boolean)
    ).size;
    const completeCount = records.filter((r) => r.quality === 'complete').length;
    return {
      total: records.length,
      customers: uniqueCustomers,
      senders: uniqueSenders,
      ready: completeCount,
    };
  }, [records]);

  const extractFromDataUrl = async (
    dataUrl: string,
    fileName: string,
    queueId: string
  ) => {
    try {
      const callApi = async () => {
        const res = await fetch('/api/extract-document', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        const rawText = await res.text();
        return { res, rawText };
      };

      let { res, rawText } = await callApi();

      // If proxy/server returned HTML during a cold start or reload, retry once automatically
      if (rawText.trim().startsWith('<')) {
        await new Promise((r) => setTimeout(r, 1200));
        ({ res, rawText } = await callApi());
      }

      if (rawText.trim().startsWith('<')) {
        throw new Error(
          lang === 'bn'
            ? 'সার্ভারের সাথে সংযোগ হতে পারেনি (অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন)।'
            : 'Server returned HTML instead of JSON. Please refresh the page and try again.'
        );
      }

      let payload: { extracted?: RawExtractionPayload; error?: string };
      try {
        payload = JSON.parse(rawText);
      } catch {
        throw new Error(
          lang === 'bn'
            ? 'সার্ভারের উত্তর পড়া যায়নি, অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Invalid response from server. Please try again.'
        );
      }

      if (!res.ok || !payload.extracted) {
        throw new Error(payload.error || 'Document extraction failed.');
      }

      const record = sanitizeExtractedRecord(payload.extracted, {
        fileName,
        previewDataUrl: dataUrl.startsWith('data:image/') ? dataUrl : undefined,
      });

      setRecords((prev) => [record, ...prev]);
      setQueue((prev) =>
        prev.map((q) => (q.id === queueId ? { ...q, status: 'done' } : q))
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Extraction error';
      setGlobalError(msg);
      setQueue((prev) =>
        prev.map((q) =>
          q.id === queueId ? { ...q, status: 'error', errorMessage: msg } : q
        )
      );
    }
  };

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    setGlobalError(null);
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const files = incoming.filter(isSupportedDocumentFile);
    if (files.length === 0) {
      setGlobalError(
        lang === 'bn'
          ? 'অনুগ্রহ করে JPG, PNG, WEBP, HEIC ছবি অথবা PDF ডকুমেন্ট দিন।'
          : 'Please select a valid image (JPG, PNG, WEBP, HEIC) or PDF document.'
      );
      return;
    }

    const newQueueItems: QueueItem[] = files.map((file, idx) => ({
      id: `q_${Date.now()}_${idx}`,
      fileName: file.name || `document_${idx + 1}.jpg`,
      status: 'processing',
    }));

    setQueue((prev) => [...newQueueItems, ...prev].slice(0, 9));

    await Promise.all(
      files.map(async (file, idx) => {
        const qId = newQueueItems[idx].id;
        try {
          const dataUrl = await fileToOptimizedDataUrl(file);
          await extractFromDataUrl(dataUrl, file.name || `document_${idx + 1}.jpg`, qId);
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Failed to read image';
          setGlobalError(msg);
          setQueue((prev) =>
            prev.map((q) =>
              q.id === qId ? { ...q, status: 'error', errorMessage: msg } : q
            )
          );
        }
      })
    );
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedFiles: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) pastedFiles.push(file);
        }
      }
      if (pastedFiles.length > 0) {
        void handleFilesSelected(pastedFiles);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  const handleRunSample = async () => {
    setGlobalError(null);
    setIsRunningSample(true);
    const qId = `q_sample_${Date.now()}`;
    const fileName = 'sample-courier-slip.png';
    const sampleItem: QueueItem = { id: qId, fileName, status: 'processing' };
    setQueue((prev) => [sampleItem, ...prev].slice(0, 9));

    try {
      const dataUrl = createSampleCourierSlipDataUrl();
      await extractFromDataUrl(dataUrl, fileName, qId);
      setMobileTab('sheet');
    } finally {
      setIsRunningSample(false);
    }
  };

  const handleExtractText = async (rawDocumentText: string): Promise<boolean> => {
    setGlobalError(null);
    const clean = rawDocumentText.trim();
    if (clean.length < 8) {
      setGlobalError(t.textTooShortError);
      return false;
    }

    setIsExtractingText(true);
    const qId = `q_text_${Date.now()}`;
    const label = lang === 'bn' ? 'টেক্সট ইনপুট' : 'Text Input';
    const textItem: QueueItem = { id: qId, fileName: label, status: 'processing' };
    setQueue((prev) => [textItem, ...prev].slice(0, 9));

    try {
      const callApi = async () => {
        const res = await fetch('/api/extract-document', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ documentText: clean }),
        });
        const rawText = await res.text();
        return { res, rawText };
      };

      let { res, rawText } = await callApi();
      if (rawText.trim().startsWith('<')) {
        await new Promise((r) => setTimeout(r, 1200));
        ({ res, rawText } = await callApi());
      }
      if (rawText.trim().startsWith('<')) {
        throw new Error(
          lang === 'bn'
            ? 'সার্ভারের সাথে সংযোগ হতে পারেনি (অনুগ্রহ করে পেজটি রিফ্রেশ করে আবার চেষ্টা করুন)।'
            : 'Server returned HTML instead of JSON. Please refresh the page and try again.'
        );
      }

      let payload: {
        extractedRecords?: RawExtractionPayload[];
        extracted?: RawExtractionPayload;
        error?: string;
      };
      try {
        payload = JSON.parse(rawText);
      } catch {
        throw new Error(
          lang === 'bn'
            ? 'সার্ভারের উত্তর পড়া যায়নি, অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Invalid response from server. Please try again.'
        );
      }

      if (!res.ok) {
        throw new Error(payload.error || 'Text extraction failed.');
      }

      const rawList =
        Array.isArray(payload.extractedRecords) && payload.extractedRecords.length > 0
          ? payload.extractedRecords
          : payload.extracted
            ? [payload.extracted]
            : [];

      if (rawList.length === 0) {
        throw new Error(
          lang === 'bn'
            ? 'এই লেখায় কাস্টমার বা প্রেরকের কোনো তথ্য পাওয়া যায়নি।'
            : 'Could not find customer or sender details in the provided text.'
        );
      }

      const sanitized = rawList.map((item, idx) =>
        sanitizeExtractedRecord(item, {
          fileName: rawList.length > 1 ? `${label} #${idx + 1}` : label,
        })
      );

      setRecords((prev) => [...sanitized.reverse(), ...prev]);
      setQueue((prev) =>
        prev.map((q) => (q.id === qId ? { ...q, status: 'done' } : q))
      );
      setMobileTab('sheet');
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Text extraction error';
      setGlobalError(msg);
      setQueue((prev) =>
        prev.map((q) =>
          q.id === qId ? { ...q, status: 'error', errorMessage: msg } : q
        )
      );
      return false;
    } finally {
      setIsExtractingText(false);
    }
  };

  const handleUpdateField = (
    id: string,
    field: keyof ExtractedContactRecord,
    value: string
  ) => {
    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.id !== id) return rec;
        const next: ExtractedContactRecord = { ...rec, [field]: value };
        next.quality = computeRecordQuality(next);
        return next;
      })
    );
  };

  const handleSaveInspected = (updated: ExtractedContactRecord) => {
    const cleaned: ExtractedContactRecord = {
      ...updated,
      customerPhone: normalizePhoneNumber(updated.customerPhone) || updated.customerPhone.trim(),
      senderPhone: normalizePhoneNumber(updated.senderPhone) || updated.senderPhone.trim(),
      orderedItems: updated.orderedItems.trim(),
      itemQuantity: normalizeItemQuantity(updated.itemQuantity),
      orderDate: normalizeDateText(updated.orderDate),
      deliveryDate: normalizeDateText(updated.deliveryDate),
      codAmount: normalizeAmount(updated.codAmount) || updated.codAmount.trim(),
    };
    cleaned.quality = computeRecordQuality(cleaned);

    setRecords((prev) => prev.map((r) => (r.id === cleaned.id ? cleaned : r)));
    setInspectingRecord(null);
  };

  const handleAddBlankRow = () => {
    const blank = sanitizeExtractedRecord(
      {},
      { fileName: lang === 'bn' ? 'ম্যানুয়াল এন্ট্রি' : 'Manual Entry' }
    );
    setRecords((prev) => [blank, ...prev]);
    setInspectingRecord(blank);
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleClearAll = () => {
    setRecords([]);
    setQueue([]);
  };

  const handleExportExcel = () => {
    if (records.length === 0) return;
    const wb = buildExcelWorkbook(records, lang, { includeItems, includeDates });
    const dateStamp = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `BDGIFT_DATABASE_${dateStamp}.xlsx`);
  };

  const handleCopyTsv = async () => {
    const tsv = recordsToTsv(filteredRecords, lang, { includeItems, includeDates });
    await navigator.clipboard.writeText(tsv);
  };

  const scrollToSection = (section: 'scan' | 'sheet') => {
    setMobileTab(section);
    const el = document.getElementById(section);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-12">
      <TopBar
        lang={lang}
        recordCount={records.length}
        onExportExcel={handleExportExcel}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        onNavigateSection={scrollToSection}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onDirectInstall={() => {
          void install();
        }}
      />

      <main className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
        {/* Hero & Workspace Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  if (isInstallable) {
                    void install();
                  } else {
                    setIsInstallModalOpen(true);
                  }
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Smartphone className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{t.installAppBtn}</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`min-h-[32px] px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[32px] px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>

        {/* 4-Column Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs font-medium text-slate-500">{t.statTotalDocs}</div>
            <div className="mt-1 text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {metrics.total}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs font-medium text-slate-500">{t.statCustomers}</div>
            <div className="mt-1 text-2xl font-bold font-mono text-teal-700 tabular-nums">
              {metrics.customers}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs font-medium text-slate-500">{t.statSenders}</div>
            <div className="mt-1 text-2xl font-bold font-mono text-amber-700 tabular-nums">
              {metrics.senders}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5">
            <div className="text-xs font-medium text-slate-500">{t.statReadyRows}</div>
            <div className="mt-1 text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {metrics.ready}
            </div>
          </div>
        </div>

        <UploadZone
          lang={lang}
          queue={queue}
          isRunningSample={isRunningSample}
          isExtractingText={isExtractingText}
          globalError={globalError}
          onFilesSelected={handleFilesSelected}
          onExtractText={handleExtractText}
          onRunSample={handleRunSample}
          onDismissError={() => setGlobalError(null)}
        />

        <SpreadsheetTable
          lang={lang}
          records={records}
          filteredRecords={filteredRecords}
          searchQuery={searchQuery}
          filterMode={filterMode}
          includeItems={includeItems}
          includeDates={includeDates}
          isProcessing={isRunningSample || isExtractingText || queue.some((q) => q.status === 'processing')}
          onSearchChange={setSearchQuery}
          onFilterChange={setFilterMode}
          onToggleIncludeItems={() => setIncludeItems((v) => !v)}
          onToggleIncludeDates={() => setIncludeDates((v) => !v)}
          onUpdateField={handleUpdateField}
          onDeleteRecord={handleDeleteRecord}
          onInspectRecord={(r) => setInspectingRecord(r)}
          onAddBlankRow={handleAddBlankRow}
          onClearAll={handleClearAll}
          onCopyTsv={handleCopyTsv}
          onExportExcel={handleExportExcel}
        />

        {/* Quiet Footer */}
        <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-200 pt-5 text-xs text-slate-500">
          <span>BDGIFT DATABASE · PC & Mobile Progressive Web App</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsInstallModalOpen(true)}
              className="hover:text-slate-800 hover:underline underline-offset-4 cursor-pointer"
            >
              {t.installAppBtn}
            </button>
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={records.length === 0}
              className="inline-flex items-center gap-1 hover:text-slate-800 disabled:opacity-40 hover:underline underline-offset-4 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.exportExcelBtn}</span>
            </button>
          </div>
        </footer>
      </main>

      <MobileBottomNav
        lang={lang}
        activeTab={mobileTab}
        recordCount={records.length}
        onSelectTab={scrollToSection}
        onExportExcel={handleExportExcel}
        onOpenInstall={() => setIsInstallModalOpen(true)}
      />

      <RecordDetailModal
        lang={lang}
        record={inspectingRecord}
        onClose={() => setInspectingRecord(null)}
        onSave={handleSaveInspected}
      />

      <PWAInstallModal
        lang={lang}
        isOpen={isInstallModalOpen}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstall={install}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-18 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{t.offlineBanner}</span>
        </div>
      )}
    </div>
  );
}
