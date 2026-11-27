import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Search, X } from 'lucide-react';
import { CATEGORY_LABELS, ELEMENTS, isMetallicCategory } from '../data/elements';
import { ChemicalElement, ElementCategory } from '../types/chemistry';
import {
  getBondingColorClass,
  predictBondingFromElectronegativity,
} from '../utils/chemistryLogic';

type TableOverlayMode =
  | 'category'
  | 'electronegativity'
  | 'ionisation'
  | 'radius'
  | 'bonding';

const OVERLAY_OPTIONS: Array<{ id: TableOverlayMode; label: string }> = [
  { id: 'category', label: 'Categories' },
  { id: 'electronegativity', label: 'Electronegativity' },
  { id: 'ionisation', label: '1st Ionisation Energy' },
  { id: 'radius', label: 'Covalent Radius' },
  { id: 'bonding', label: 'Bonding & Structure' },
];

const CATEGORY_TILE_CLASSES: Record<ElementCategory, string> = {
  'alkali-metal': 'bg-rose-950/90 border-rose-700/80 text-rose-100 hover:border-rose-400',
  'alkaline-earth': 'bg-amber-950/90 border-amber-700/80 text-amber-100 hover:border-amber-400',
  'transition-metal': 'bg-slate-800/95 border-slate-600 text-slate-100 hover:border-slate-400',
  'post-transition': 'bg-teal-950/90 border-teal-700/80 text-teal-100 hover:border-teal-400',
  metalloid: 'bg-cyan-950/90 border-cyan-700/80 text-cyan-100 hover:border-cyan-400',
  'reactive-nonmetal': 'bg-sky-950/90 border-sky-700/80 text-sky-100 hover:border-sky-400',
  halogen: 'bg-indigo-950/90 border-indigo-700/80 text-indigo-100 hover:border-indigo-400',
  'noble-gas': 'bg-violet-950/90 border-violet-700/80 text-violet-100 hover:border-violet-400',
  lanthanide: 'bg-stone-900/95 border-stone-600 text-stone-100 hover:border-stone-400',
  actinide: 'bg-zinc-900/95 border-zinc-600 text-zinc-100 hover:border-zinc-400',
};

function getNumericHeatClass(
  value: number | null,
  min: number,
  max: number,
  invert = false
): string {
  if (value === null) return 'bg-slate-950/80 border-slate-800 text-slate-500';
  let ratio = (value - min) / (max - min);
  ratio = Math.max(0, Math.min(1, ratio));
  if (invert) ratio = 1 - ratio;

  if (ratio >= 0.8) return 'bg-sky-400 border-sky-300 text-slate-950';
  if (ratio >= 0.6) return 'bg-sky-600 border-sky-400 text-white';
  if (ratio >= 0.4) return 'bg-sky-800 border-sky-600 text-sky-50';
  if (ratio >= 0.2) return 'bg-slate-800 border-slate-600 text-slate-100';
  return 'bg-slate-900 border-slate-700 text-slate-300';
}

export const PeriodicTableView: React.FC = () => {
  const [selectedZ, setSelectedZ] = useState<number>(17); // Default Chlorine (classic Period 3 example)
  const [overlay, setOverlay] = useState<TableOverlayMode>('category');
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<'All' | 'Solid' | 'Liquid' | 'Gas'>('All');

  // Compare mode
  const [compareMode, setCompareMode] = useState(false);
  const [compareZ1, setCompareZ1] = useState<number>(11); // Na
  const [compareZ2, setCompareZ2] = useState<number>(17); // Cl
  const [pickingSlot, setPickingSlot] = useState<'A' | 'B'>('B');

  const selectedElement = useMemo(
    () => ELEMENTS.find((e) => e.atomicNumber === selectedZ) ?? ELEMENTS[0],
    [selectedZ]
  );

  const compareElem1 = useMemo(
    () => ELEMENTS.find((e) => e.atomicNumber === compareZ1) ?? ELEMENTS[10],
    [compareZ1]
  );
  const compareElem2 = useMemo(
    () => ELEMENTS.find((e) => e.atomicNumber === compareZ2) ?? ELEMENTS[16],
    [compareZ2]
  );

  const bondingPrediction = useMemo(
    () =>
      predictBondingFromElectronegativity(
        compareElem1.electronegativity,
        compareElem2.electronegativity,
        isMetallicCategory(compareElem1.category),
        isMetallicCategory(compareElem2.category),
        compareElem1.category === 'noble-gas',
        compareElem2.category === 'noble-gas'
      ),
    [compareElem1, compareElem2]
  );

  const queryNorm = searchQuery.trim().toLowerCase();

  const matchesFilter = (el: ChemicalElement): boolean => {
    if (stateFilter !== 'All' && el.stateAt25C !== stateFilter) return false;
    if (!queryNorm) return true;
    return (
      el.symbol.toLowerCase().includes(queryNorm) ||
      el.name.toLowerCase().includes(queryNorm) ||
      String(el.atomicNumber) === queryNorm
    );
  };

  const handleTileClick = (el: ChemicalElement) => {
    setSelectedZ(el.atomicNumber);
    if (compareMode) {
      if (pickingSlot === 'A') {
        setCompareZ1(el.atomicNumber);
        setPickingSlot('B');
      } else {
        setCompareZ2(el.atomicNumber);
        setPickingSlot('A');
      }
    }
  };

  // Period trend data for the active element's period (excluding lanthanides/actinides row clutter, using main periods 1-6)
  const periodTrendElements = useMemo(() => {
    const p = selectedElement.period;
    return ELEMENTS.filter(
      (e) =>
        e.period === p &&
        e.category !== 'lanthanide' &&
        e.category !== 'actinide'
    ).sort((a, b) => a.atomicNumber - b.atomicNumber);
  }, [selectedElement]);

  // Determine which metric to plot in Period Trend Chart
  const trendMetric: 'electronegativity' | 'ionisation' | 'radius' =
    overlay === 'ionisation'
      ? 'ionisation'
      : overlay === 'radius'
        ? 'radius'
        : 'electronegativity';

  const trendChartData = useMemo(() => {
    return periodTrendElements
      .map((el) => {
        const val =
          trendMetric === 'electronegativity'
            ? el.electronegativity
            : trendMetric === 'ionisation'
              ? el.firstIonisationEnergy
              : el.covalentRadius;
        return { el, val };
      })
      .filter((item): item is { el: ChemicalElement; val: number } => item.val !== null);
  }, [periodTrendElements, trendMetric]);

  const getTileClass = (el: ChemicalElement): string => {
    if (overlay === 'category') return CATEGORY_TILE_CLASSES[el.category];
    if (overlay === 'electronegativity')
      return getNumericHeatClass(el.electronegativity, 0.7, 4.0);
    if (overlay === 'ionisation')
      return getNumericHeatClass(el.firstIonisationEnergy, 376, 2372);
    if (overlay === 'radius')
      return getNumericHeatClass(el.covalentRadius, 32, 225, true);
    if (overlay === 'bonding') return getBondingColorClass(el.bondingStructure);
    return CATEGORY_TILE_CLASSES[el.category];
  };

  const getTileSubValue = (el: ChemicalElement): string => {
    if (overlay === 'electronegativity')
      return el.electronegativity !== null ? el.electronegativity.toFixed(1) : '—';
    if (overlay === 'ionisation')
      return el.firstIonisationEnergy !== null ? String(el.firstIonisationEnergy) : '—';
    if (overlay === 'radius')
      return el.covalentRadius !== null ? `${el.covalentRadius}` : '—';
    if (overlay === 'bonding') {
      if (el.bondingStructure === 'Covalent Molecular') return 'Mol';
      if (el.bondingStructure === 'Covalent Network') return 'Net';
      if (el.bondingStructure === 'Monatomic') return 'Mono';
      if (el.bondingStructure === 'Metallic') return 'Met';
      return '—';
    }
    return String(el.atomicMass);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Interactive SQA Periodic Table
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Explore Data Booklet trends—electronegativity, covalent radius, 1st ionisation energy, and room-temperature bonding.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="element-search" className="sr-only">
              Search element by name, symbol, or atomic number
            </label>
            <input
              id="element-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search symbol, name or #"
              className="pl-9 pr-8 py-2 text-xs text-slate-100 placeholder:text-slate-400 bg-[#111B2E] border border-slate-600 rounded-lg w-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setCompareMode((v) => {
                const next = !v;
                if (next) {
                  setCompareZ1(selectedZ);
                  setCompareZ2(selectedZ === 17 ? 11 : 17);
                  setPickingSlot('B');
                }
                return next;
              });
            }}
            aria-pressed={compareMode}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              compareMode
                ? 'bg-sky-400 text-slate-950 border-sky-300'
                : 'bg-[#15213A] text-slate-100 border-slate-600 hover:bg-[#1E2E52]'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Compare Bonding</span>
          </button>
        </div>
      </div>

      {/* Overlay Tabs + State Filter */}
      <div className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_12px_30px_-12px_rgba(0,0,0,0.8)] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1222] border border-slate-700 rounded-lg">
          {OVERLAY_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setOverlay(opt.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                overlay === opt.id
                  ? 'bg-[#1D2C4D] text-slate-50 border border-slate-600'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-400">State at 25 °C:</span>
          <div className="inline-flex items-center gap-1 p-1 bg-[#0B1222] border border-slate-700 rounded-lg">
            {(['All', 'Solid', 'Liquid', 'Gas'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStateFilter(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  stateFilter === st
                    ? 'bg-[#1D2C4D] text-slate-50 border border-slate-600'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Two-Zone Layout: Periodic Grid (left/top) + Inspector (right/bottom) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Periodic Table Grid Container */}
        <section
          aria-label="Periodic table of elements"
          className="xl:col-span-8 bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-4 sm:p-5 overflow-x-auto"
        >
          <div
            className="grid gap-1 min-w-[760px]"
            style={{
              gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
              gridTemplateRows: 'repeat(9, minmax(0, auto))',
            }}
          >
            {ELEMENTS.map((el) => {
              const isSelected = el.atomicNumber === selectedZ;
              const isCompareA = compareMode && el.atomicNumber === compareZ1;
              const isCompareB = compareMode && el.atomicNumber === compareZ2;
              const visible = matchesFilter(el);

              return (
                <button
                  key={el.atomicNumber}
                  type="button"
                  onClick={() => handleTileClick(el)}
                  aria-label={`${el.name}, atomic number ${el.atomicNumber}`}
                  style={{
                    gridColumnStart: el.gridCol,
                    gridRowStart: el.gridRow,
                  }}
                  className={`relative p-1 rounded border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${getTileClass(
                    el
                  )} ${
                    isSelected
                      ? 'ring-2 ring-white ring-offset-1 ring-offset-[#111B2E] z-10 scale-[1.04]'
                      : ''
                  } ${
                    isCompareA || isCompareB
                      ? 'ring-2 ring-sky-400 ring-offset-1 ring-offset-[#111B2E] z-10'
                      : ''
                  } ${visible ? 'opacity-100' : 'opacity-20'}`}
                >
                  <div className="flex items-center justify-between text-[9px] leading-none font-mono tabular-nums opacity-85">
                    <span>{el.atomicNumber}</span>
                    {isCompareA && <span className="font-bold text-sky-300">A</span>}
                    {isCompareB && <span className="font-bold text-sky-300">B</span>}
                  </div>
                  <div className="font-display text-xs sm:text-sm font-bold leading-tight text-center mt-0.5">
                    {el.symbol}
                  </div>
                  <div className="text-[9px] leading-none font-mono tabular-nums text-center opacity-85 truncate mt-0.5">
                    {getTileSubValue(el)}
                  </div>
                </button>
              );
            })}

            {/* Spacer label for Lanthanides / Actinides */}
            <div
              style={{ gridColumnStart: 1, gridColumnEnd: 4, gridRowStart: 8 }}
              className="flex items-center justify-end pr-2 text-[10px] font-medium text-slate-400"
            >
              Lanthanides
            </div>
            <div
              style={{ gridColumnStart: 1, gridColumnEnd: 4, gridRowStart: 9 }}
              className="flex items-center justify-end pr-2 text-[10px] font-medium text-slate-400"
            >
              Actinides
            </div>
          </div>

          {/* Overlay Legend */}
          <div className="mt-4 pt-3 border-t border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
            <div>
              {overlay === 'category' && 'Click any element tile to inspect SQA Data Booklet properties and Period trends.'}
              {overlay === 'electronegativity' && 'Pauling Electronegativity: higher attraction for bonding electrons (brighter cyan/blue).'}
              {overlay === 'ionisation' && 'First Ionisation Energy (kJ mol⁻¹): energy to remove 1 mole of outer electrons.'}
              {overlay === 'radius' && 'Covalent Radius (pm): half the distance between nuclei of two bonded atoms (brighter = smaller radius).'}
              {overlay === 'bonding' && 'Room-temperature structure: Monatomic · Covalent Molecular · Covalent Network · Metallic.'}
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              118 Elements · SQA Data Booklet Values
            </div>
          </div>
        </section>

        {/* Right Inspector & Bonding Comparison Panel */}
        <aside className="xl:col-span-4 space-y-5">
          {compareMode && (
            <section className="bg-[#111B2E]/95 border border-sky-400/80 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-slate-50">
                  Bonding Type Predictor
                </h2>
                <button
                  type="button"
                  onClick={() => setCompareMode(false)}
                  className="text-xs text-slate-400 hover:text-slate-100"
                >
                  Close
                </button>
              </div>
              <p className="text-xs text-slate-300">
                Click Element A or B below, then click any periodic table tile to compare electronegativities.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPickingSlot('A')}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    pickingSlot === 'A'
                      ? 'bg-sky-950/90 border-sky-400'
                      : 'bg-[#182542] border-slate-600 hover:border-slate-400'
                  }`}
                >
                  <div className="text-[11px] font-medium text-sky-300">
                    Element A {pickingSlot === 'A' ? '(picking)' : ''}
                  </div>
                  <div className="font-display text-base font-bold text-slate-50 mt-0.5">
                    {compareElem1.symbol} · {compareElem1.name}
                  </div>
                  <div className="font-mono text-xs text-slate-300 tabular-nums mt-0.5">
                    EN: {compareElem1.electronegativity ?? 'N/A'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPickingSlot('B')}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    pickingSlot === 'B'
                      ? 'bg-sky-950/90 border-sky-400'
                      : 'bg-[#182542] border-slate-600 hover:border-slate-400'
                  }`}
                >
                  <div className="text-[11px] font-medium text-sky-300">
                    Element B {pickingSlot === 'B' ? '(picking)' : ''}
                  </div>
                  <div className="font-display text-base font-bold text-slate-50 mt-0.5">
                    {compareElem2.symbol} · {compareElem2.name}
                  </div>
                  <div className="font-mono text-xs text-slate-300 tabular-nums mt-0.5">
                    EN: {compareElem2.electronegativity ?? 'N/A'}
                  </div>
                </button>
              </div>

              <div className="p-3.5 rounded-lg bg-[#182542] border border-slate-600/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-300">Predicted Bonding</span>
                  <span className="font-mono font-semibold text-slate-50 tabular-nums">
                    ΔEN = {bondingPrediction.difference !== null ? bondingPrediction.difference : '—'}
                  </span>
                </div>
                <div className="font-display text-base font-bold text-sky-300">
                  {bondingPrediction.type}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {bondingPrediction.explanation}
                </p>
              </div>
            </section>
          )}

          {/* Selected Element Detailed Card */}
          <section className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-sky-300">
                  Atomic No. {selectedElement.atomicNumber} · Period {selectedElement.period} · Group {selectedElement.group}
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-50 mt-0.5">
                  {selectedElement.name} ({selectedElement.symbol})
                </h2>
                <div className="text-xs text-slate-300 mt-0.5">
                  {CATEGORY_LABELS[selectedElement.category]} · {selectedElement.stateAt25C} at 25 °C
                </div>
              </div>
              <div className="w-14 h-14 rounded-xl bg-[#1A2847] border border-slate-500 flex flex-col items-center justify-center shrink-0">
                <span className="font-mono text-[10px] text-slate-300 leading-none">
                  {selectedElement.atomicNumber}
                </span>
                <span className="font-display text-xl font-bold text-slate-50 leading-tight">
                  {selectedElement.symbol}
                </span>
              </div>
            </div>

            {/* Key Data Booklet Readout Grid */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Electron Arrangement</div>
                <div className="font-mono text-sm font-semibold text-slate-50 tabular-nums mt-0.5">
                  {selectedElement.electronArrangement}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Relative Atomic Mass</div>
                <div className="font-mono text-sm font-semibold text-slate-50 tabular-nums mt-0.5">
                  {selectedElement.atomicMass}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Electronegativity</div>
                <div className="font-mono text-sm font-semibold text-slate-50 tabular-nums mt-0.5">
                  {selectedElement.electronegativity !== null
                    ? selectedElement.electronegativity.toFixed(1)
                    : 'Not defined'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Covalent Radius</div>
                <div className="font-mono text-sm font-semibold text-slate-50 tabular-nums mt-0.5">
                  {selectedElement.covalentRadius !== null
                    ? `${selectedElement.covalentRadius} pm`
                    : '—'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">1st Ionisation Energy</div>
                <div className="font-mono text-sm font-semibold text-slate-50 tabular-nums mt-0.5">
                  {selectedElement.firstIonisationEnergy !== null
                    ? `${selectedElement.firstIonisationEnergy} kJ mol⁻¹`
                    : '—'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Bonding &amp; Structure</div>
                <div className="font-sans text-sm font-semibold text-slate-50 mt-0.5">
                  {selectedElement.bondingStructure}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Melting / Boiling Point</div>
                <div className="font-mono text-xs font-semibold text-slate-50 tabular-nums mt-0.5">
                  {selectedElement.meltingPointK ?? '—'} K / {selectedElement.boilingPointK ?? '—'} K
                </div>
              </div>
              <div className="p-3 rounded-lg bg-[#182542] border border-slate-600/90">
                <div className="text-slate-400">Common Ions</div>
                <div className="font-mono text-sm font-semibold text-slate-50 mt-0.5">
                  {selectedElement.commonIons ?? 'None / Neutral'}
                </div>
              </div>
            </div>

            {/* Period Trend Mini-Chart (SVG) */}
            {trendChartData.length >= 2 && (
              <div className="pt-3 border-t border-slate-700/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-100">
                    Period {selectedElement.period} Trend:{' '}
                    {trendMetric === 'electronegativity'
                      ? 'Electronegativity'
                      : trendMetric === 'ionisation'
                        ? '1st Ionisation Energy'
                        : 'Covalent Radius'}
                  </span>
                  <span className="text-sky-300">
                    {selectedElement.symbol} highlighted
                  </span>
                </div>
                <PeriodTrendSvg
                  data={trendChartData}
                  selectedZ={selectedElement.atomicNumber}
                  onSelect={setSelectedZ}
                />
              </div>
            )}

            {/* SQA Higher Chemistry Note */}
            <div className="pt-3 border-t border-slate-700/80 space-y-1">
              <div className="text-xs font-semibold text-slate-100">
                Higher Chemistry Revision Note
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedElement.sqaNote}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

interface PeriodTrendSvgProps {
  data: Array<{ el: ChemicalElement; val: number }>;
  selectedZ: number;
  onSelect: (z: number) => void;
}

const PeriodTrendSvg: React.FC<PeriodTrendSvgProps> = ({ data, selectedZ, onSelect }) => {
  const width = 340;
  const height = 110;
  const padX = 24;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const vals = data.map((d) => d.val);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const range = maxVal - minVal || 1;

  const points = data.map((d, idx) => {
    const x = padX + (idx / Math.max(1, data.length - 1)) * innerW;
    const y = padY + innerH - ((d.val - minVal) / range) * innerH;
    return { x, y, ...d };
  });

  const polylinePoints = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-28 bg-[#0A1120] border border-slate-700/80 rounded-lg"
      role="img"
      aria-label="Periodicity trend chart"
    >
      <line x1={padX} y1={padY + innerH} x2={width - padX} y2={padY + innerH} stroke="#334155" strokeWidth="1" />
      <polyline
        fill="none"
        stroke="#38bdf8"
        strokeWidth="2"
        points={polylinePoints}
      />
      {points.map((pt) => {
        const active = pt.el.atomicNumber === selectedZ;
        return (
          <g key={pt.el.atomicNumber} className="cursor-pointer" onClick={() => onSelect(pt.el.atomicNumber)}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r={active ? 5 : 3}
              fill={active ? '#ffffff' : '#38bdf8'}
              stroke="#0b1222"
              strokeWidth="1.5"
            />
            {(active || points.length <= 10) && (
              <text
                x={pt.x}
                y={height - 4}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight={active ? '700' : '500'}
                fill={active ? '#f8fafc' : '#94a3b8'}
              >
                {pt.el.symbol}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};
