import React, { useEffect } from 'react';
import { X, BookOpen } from 'lucide-react';
import { DATA_BOOKLET_FORMULAS, KEY_REDOX_HALF_EQUATIONS } from '../data/curriculum';
import { ChemText } from './ChemText';

interface DataBookletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataBookletModal: React.FC<DataBookletModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-booklet-title"
    >
      <div className="bg-[#111B2E] border border-slate-600 rounded-xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700 bg-[#0D1525] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-400 shrink-0" aria-hidden="true" />
            <h2 id="data-booklet-title" className="font-display text-lg font-semibold text-slate-50">
              SQA Data Booklet Quick Reference
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Data Booklet Reference"
            className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-8">
          <section>
            <h3 className="text-sm font-semibold text-slate-100 mb-3">
              Key Constants &amp; Equations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {DATA_BOOKLET_FORMULAS.map((item) => (
                <div
                  key={item.name}
                  className="p-4 rounded-lg border border-slate-600/90 bg-[#1A2742] space-y-1.5"
                >
                  <div className="text-xs text-slate-400">{item.unitTag}</div>
                  <div className="text-sm font-semibold text-slate-50">{item.name}</div>
                  <div className="font-mono text-sm font-semibold text-sky-300 pt-0.5">
                    <ChemText text={item.formula} />
                  </div>
                  <div className="text-xs text-slate-300">{item.variables}</div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-100 mb-3">
              Key Electrochemical &amp; Redox Half-Equations
            </h3>
            <div className="divide-y divide-slate-700 border border-slate-600 rounded-lg overflow-hidden">
              {KEY_REDOX_HALF_EQUATIONS.map((eq) => (
                <div key={eq.name} className="p-4 bg-[#162138] space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-100">{eq.name}</span>
                    <span className="text-xs text-slate-400">{eq.colourChange}</span>
                  </div>
                  <div className="font-mono text-sm text-sky-200">
                    <ChemText text={eq.equation} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="p-4 rounded-lg bg-[#1A2742] border border-slate-600 text-xs text-slate-300 space-y-1">
            <div className="font-semibold text-slate-100">SQA Higher Grade Boundaries (Typical)</div>
            <div>Grade A: 70%+ · Grade B: 60–69% · Grade C: 50–59% · Grade D: 40–49%</div>
          </section>
        </div>
      </div>
    </div>
  );
};
