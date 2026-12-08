import React from 'react';
import { Camera, Download, FileSpreadsheet, Smartphone } from 'lucide-react';
import type { Language } from '../types/document';
import { TRANSLATIONS } from '../i18n/translations';

interface MobileBottomNavProps {
  lang: Language;
  activeTab: 'scan' | 'sheet';
  recordCount: number;
  onSelectTab: (tab: 'scan' | 'sheet') => void;
  onExportExcel: () => void;
  onOpenInstall: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  lang,
  activeTab,
  recordCount,
  onSelectTab,
  onExportExcel,
  onOpenInstall,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 h-15 items-center">
        <button
          type="button"
          onClick={() => onSelectTab('scan')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeTab === 'scan' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Camera className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-full px-1">{t.navScan}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('sheet')}
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeTab === 'sheet' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-full px-1">
            {t.navSheet} ({recordCount})
          </span>
        </button>

        <button
          type="button"
          onClick={onExportExcel}
          disabled={recordCount === 0}
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-700 disabled:text-slate-300 cursor-pointer"
        >
          <Download className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-full px-1">Excel</span>
        </button>

        <button
          type="button"
          onClick={onOpenInstall}
          className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600 cursor-pointer"
        >
          <Smartphone className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-full px-1">{t.navInstall}</span>
        </button>
      </div>
    </nav>
  );
};
