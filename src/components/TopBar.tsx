import React from 'react';
import { Download } from 'lucide-react';
import type { Language } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';

interface TopBarProps {
  lang: Language;
  recordCount: number;
  onExportExcel: () => void;
  onOpenInstallModal: () => void;
  onNavigateSection: (section: 'scan' | 'sheet') => void;
  isInstallable: boolean;
  isInstalled: boolean;
  onDirectInstall: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  recordCount,
  onExportExcel,
  onOpenInstallModal,
  onNavigateSection,
  isInstallable,
  isInstalled,
  onDirectInstall,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#scan"
          onClick={(e) => {
            e.preventDefault();
            onNavigateSection('scan');
          }}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        >
          {t.brand}
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#scan"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('scan');
            }}
            className="py-1 hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            {t.navScan}
          </a>
          <a
            href="#sheet"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('sheet');
            }}
            className="py-1 hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            {t.navSheet}
          </a>
          {!isInstalled && (
            <button
              type="button"
              onClick={isInstallable ? onDirectInstall : onOpenInstallModal}
              className="py-1 hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {t.navInstall}
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportExcel}
            disabled={recordCount === 0}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.exportExcelBtn}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
