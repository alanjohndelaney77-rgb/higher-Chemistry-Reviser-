import { SqaUnitId, SqaUnitMeta } from '../types/chemistry';

export const SQA_UNITS: Record<SqaUnitId, SqaUnitMeta> = {
  unit1: {
    id: 'unit1',
    shortName: 'Unit 1',
    title: 'Chemical Changes and Structure',
    subtitle: 'Periodicity, structure & bonding, and redox reactions',
    topics: [
      'Controlling the Rate',
      'Periodicity',
      'Structure & Bonding',
      'Oxidising & Reducing Agents',
    ],
  },
  unit2: {
    id: 'unit2',
    shortName: 'Unit 2',
    title: "Nature's Chemistry",
    subtitle: 'Esters, fats & oils, proteins, terpenes & antioxidants',
    topics: [
      'Systematic Carbon Chemistry',
      'Esters, Fats & Oils',
      'Soaps, Detergents & Emulsions',
      'Proteins & Cooking',
      'Oxidation of Food & Fragrances',
      'Skin Care & Free Radicals',
    ],
  },
  unit3: {
    id: 'unit3',
    shortName: 'Unit 3',
    title: 'Chemistry in Society',
    subtitle: 'Molar volume, equilibria, chemical energy & analysis',
    topics: [
      'Getting the Most from Reactants',
      'Controlling the Rate',
      'Chemical Energy & Hess Law',
      'Equilibria & Le Chatelier',
      'Chemical Analysis & Titrations',
    ],
  },
  researching: {
    id: 'researching',
    shortName: 'Researching',
    title: 'Researching Chemistry',
    subtitle: 'Apparatus, volumetric analysis, errors & experimental design',
    topics: [
      'Volumetric Titrations',
      'Standard Solutions',
      'Gas Collection & Apparatus',
      'Gravimetric & Colorimetric Analysis',
    ],
  },
};

export const SQA_UNIT_ORDER: SqaUnitId[] = ['unit1', 'unit2', 'unit3', 'researching'];

export interface DataBookletFormula {
  name: string;
  formula: string;
  variables: string;
  unitTag: string;
}

export const DATA_BOOKLET_FORMULAS: DataBookletFormula[] = [
  {
    name: 'Heat Energy Absorbed by Water',
    formula: 'E_h = c m ΔT',
    variables: 'c = 4.18 kJ kg⁻¹ °C⁻¹, m in kg, ΔT in °C',
    unitTag: 'Unit 3 · Chemical Energy',
  },
  {
    name: 'Number of Moles (Solution)',
    formula: 'n = c × V',
    variables: 'c in mol l⁻¹, V in litres (divide cm³ by 1000)',
    unitTag: 'Unit 3 · Reactants & Titrations',
  },
  {
    name: 'Number of Moles (Gas Volume)',
    formula: 'n = V / V_m',
    variables: 'V_m = molar volume (typically 24.0 l mol⁻¹ at r.t.p.)',
    unitTag: 'Unit 3 · Molar Volume',
  },
  {
    name: 'Percentage Yield',
    formula: '% Yield = (Actual Yield / Theoretical Yield) × 100',
    variables: 'Both yields in identical mass or mole units',
    unitTag: 'Unit 3 · Reactants',
  },
  {
    name: 'Atom Economy',
    formula: '% Atom Economy = (Mass of desired product / Total mass of reactants) × 100',
    variables: 'Use gram formula masses multiplied by balancing coefficients',
    unitTag: 'Unit 3 · Reactants',
  },
  {
    name: 'Enthalpy from Bond Enthalpies',
    formula: 'ΔH = Σ(Bonds broken) - Σ(Bonds made)',
    variables: 'Reactant bonds broken (+) minus product bonds formed (-)',
    unitTag: 'Unit 3 · Chemical Energy',
  },
];

export const KEY_REDOX_HALF_EQUATIONS = [
  {
    name: 'Acidified Permanganate (Strong Oxidising Agent)',
    equation: 'MnO_4^- + 8H^+ + 5e^- -> Mn^{2+} + 4H_2O',
    colourChange: 'Purple to colourless',
  },
  {
    name: 'Acidified Dichromate (Oxidises 1° & 2° Alcohols)',
    equation: 'Cr_2O_7^{2-} + 14H^+ + 6e^- -> 2Cr^{3+} + 7H_2O',
    colourChange: 'Orange to green',
  },
  {
    name: 'Hydrogen Peroxide (Oxidising Agent)',
    equation: 'H_2O_2 + 2H^+ + 2e^- -> 2H_2O',
    colourChange: 'Colourless',
  },
  {
    name: 'Thiosulfate (Redox Titration with Iodine)',
    equation: '2S_2O_3^{2-} -> S_4O_6^{2-} + 2e^-',
    colourChange: 'Blue-black starch indicator turns colourless at endpoint',
  },
];
