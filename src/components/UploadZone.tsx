import React, { useState } from 'react';
import {
  Camera,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import type { Language, QueueItem } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';
import { getSampleOrderText } from '../utils/sampleDocuments';

interface UploadZoneProps {
  lang: Language;
  queue: QueueItem[];
  isRunningSample: boolean;
  isExtractingText: boolean;
  globalError: string | null;
  onFilesSelected: (files: FileList | File[]) => void;
  onExtractText: (rawText: string) => Promise<boolean>;
  onRunSample: () => void;
  onDismissError: () => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  lang,
  queue,
  isRunningSample,
  isExtractingText,
  globalError,
  onFilesSelected,
  onExtractText,
  onRunSample,
  onDismissError,
}) => {
  const t = TRANSLATIONS[lang];
  const [inputMode, setInputMode] = useState<'photo' | 'text'>('photo');
  const [textInput, setTextInput] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleSubmitText = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onExtractText(textInput);
    if (ok) {
      setTextInput('');
    }
  };

  return (
    <section id="scan" aria-labelledby="upload-heading" className="space-y-4">
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`rounded-xl border transition-colors bg-white p-5 sm:p-7 ${
          isDragging ? 'border-teal-700 bg-teal-50/40' : 'border-slate-200'
        }`}
      >
        {/* Mode switcher: Photo/Document vs Text/Message */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div
            role="tablist"
            aria-label="Document input mode"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'photo'}
              onClick={() => setInputMode('photo')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputMode === 'photo'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.inputModePhoto}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'text'}
              onClick={() => setInputMode('text')}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                inputMode === 'text'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.inputModeText}</span>
            </button>
          </div>
        </div>

        {inputMode === 'photo' ? (
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2
                id="upload-heading"
                className="text-lg sm:text-xl font-semibold text-slate-900"
              >
                {t.uploadTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.uploadHint}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Native label wrapping transparent file input ensures direct user-gesture file picking on PC, Android, iOS, and iframes */}
              <label className="relative inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-slate-900">
                <ImagePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.choosePhotosBtn}</span>
                <input
                  type="file"
                  accept="image/*,.jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,application/pdf"
                  multiple
                  aria-label={t.choosePhotosBtn}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  onChange={(e) => {
                    const list = e.currentTarget.files;
                    if (list && list.length > 0) {
                      const picked = Array.from(list);
                      e.currentTarget.value = '';
                      onFilesSelected(picked);
                    }
                  }}
                />
              </label>

              <label className="relative inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-700">
                <Camera className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true" />
                <span>{t.cameraBtn}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  aria-label={t.cameraBtn}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  onChange={(e) => {
                    const list = e.currentTarget.files;
                    if (list && list.length > 0) {
                      const picked = Array.from(list);
                      e.currentTarget.value = '';
                      onFilesSelected(picked);
                    }
                  }}
                />
              </label>

              <button
                type="button"
                onClick={onRunSample}
                disabled={isRunningSample}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-700/30 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-800 hover:bg-teal-100/70 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                {isRunningSample ? (
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isRunningSample ? t.trySampleLoading : t.trySampleBtn}</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitText} className="space-y-4">
            <div className="space-y-1.5">
              <h2
                id="upload-heading"
                className="text-lg sm:text-xl font-semibold text-slate-900"
              >
                {t.textUploadTitle}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.textUploadHint}
              </p>
            </div>

            <div>
              <label htmlFor="order-text-input" className="sr-only">
                {t.textUploadTitle}
              </label>
              <textarea
                id="order-text-input"
                rows={5}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={t.textPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isExtractingText || textInput.trim().length === 0}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                {isExtractingText ? (
                  <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isExtractingText ? t.extractingTextBtn : t.extractTextBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => setTextInput(getSampleOrderText(lang))}
                disabled={isExtractingText}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-700/30 bg-teal-50 px-4 py-2.5 text-sm font-medium text-teal-800 hover:bg-teal-100/70 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.trySampleTextBtn}</span>
              </button>

              {textInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTextInput('')}
                  disabled={isExtractingText}
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.clearTextBtn}
                </button>
              )}
            </div>
          </form>
        )}

        {globalError && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
              <span>
                <strong className="font-semibold">{t.errorPrefix}</strong> {globalError}
              </span>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              className="text-xs font-medium text-red-700 hover:underline shrink-0 cursor-pointer"
            >
              {t.closeBtn}
            </button>
          </div>
        )}

        {queue.length > 0 && (
          <div className="mt-5 border-t border-slate-100 pt-4">
            <h3 className="text-xs font-semibold text-slate-500 mb-2.5">
              {t.queueTitle}
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {queue.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-slate-800">
                    {item.fileName}
                  </span>
                  {item.status === 'processing' && (
                    <span className="inline-flex items-center gap-1.5 text-teal-700 font-medium shrink-0">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      {t.processingStatus}
                    </span>
                  )}
                  {item.status === 'done' && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.doneStatus}
                    </span>
                  )}
                  {item.status === 'error' && (
                    <span className="inline-flex items-center gap-1 text-red-700 font-medium shrink-0">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.errorStatus}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
};

