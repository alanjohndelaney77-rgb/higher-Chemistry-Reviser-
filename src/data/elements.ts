import { ChemicalElement, ElementCategory, BondingStructureType } from '../types/chemistry';

interface CompactElementDef {
  z: number;
  sym: string;
  name: string;
  mass: number;
  p: number; // period
  g: number; // group 1-18
  row: number; // gridRow 1-9
  col: number; // gridCol 1-18
  cat: ElementCategory;
  ea: string; // electron arrangement
  en: number | null; // Pauling electronegativity
  cr: number | null; // covalent radius pm
  ie: number | null; // 1st ionisation energy kJ/mol
  mp: number | null; // melting point K
  bp: number | null; // boiling point K
  st: 'Solid' | 'Liquid' | 'Gas';
  bs: BondingStructureType;
  ions?: string;
  note: string;
}

const RAW_ELEMENTS: CompactElementDef[] = [
  { z: 1, sym: 'H', name: 'Hydrogen', mass: 1.0, p: 1, g: 1, row: 1, col: 1, cat: 'reactive-nonmetal', ea: '1', en: 2.2, cr: 37, ie: 1312, mp: 14, bp: 20, st: 'Gas', bs: 'Covalent Molecular', ions: 'H⁺, H⁻', note: 'Diatomic covalent molecular gas (H₂) with weak London dispersion forces.' },
  { z: 2, sym: 'He', name: 'Helium', mass: 4.0, p: 1, g: 18, row: 1, col: 18, cat: 'noble-gas', ea: '2', en: null, cr: 32, ie: 2372, mp: 1, bp: 4, st: 'Gas', bs: 'Monatomic', note: 'Highest first ionisation energy of any element due to full 1st shell and minimal shielding.' },

  { z: 3, sym: 'Li', name: 'Lithium', mass: 6.9, p: 2, g: 1, row: 2, col: 1, cat: 'alkali-metal', ea: '2,1', en: 1.0, cr: 134, ie: 520, mp: 454, bp: 1615, st: 'Solid', bs: 'Metallic', ions: 'Li⁺', note: 'Largest covalent radius in Period 2; low electronegativity and low 1st ionisation energy.' },
  { z: 4, sym: 'Be', name: 'Beryllium', mass: 9.0, p: 2, g: 2, row: 2, col: 2, cat: 'alkaline-earth', ea: '2,2', en: 1.6, cr: 90, ie: 900, mp: 1560, bp: 2742, st: 'Solid', bs: 'Metallic', ions: 'Be²⁺', note: 'Increased nuclear charge across Period 2 pulls outer electrons closer than in Li.' },
  { z: 5, sym: 'B', name: 'Boron', mass: 10.8, p: 2, g: 13, row: 2, col: 13, cat: 'metalloid', ea: '2,3', en: 2.0, cr: 82, ie: 801, mp: 2349, bp: 4200, st: 'Solid', bs: 'Covalent Network', note: 'Covalent network solid with an extremely high melting point.' },
  { z: 6, sym: 'C', name: 'Carbon', mass: 12.0, p: 2, g: 14, row: 2, col: 14, cat: 'reactive-nonmetal', ea: '2,4', en: 2.5, cr: 77, ie: 1086, mp: 3823, bp: 4098, st: 'Solid', bs: 'Covalent Network', note: 'Diamond and graphite are giant covalent networks; fullerenes (C₆₀) are covalent molecular.' },
  { z: 7, sym: 'N', name: 'Nitrogen', mass: 14.0, p: 2, g: 15, row: 2, col: 15, cat: 'reactive-nonmetal', ea: '2,5', en: 3.0, cr: 75, ie: 1402, mp: 63, bp: 77, st: 'Gas', bs: 'Covalent Molecular', ions: 'N³⁻', note: 'Diatomic molecule (N₂) with a strong triple covalent bond but weak London dispersion forces between molecules.' },
  { z: 8, sym: 'O', name: 'Oxygen', mass: 16.0, p: 2, g: 16, row: 2, col: 16, cat: 'reactive-nonmetal', ea: '2,6', en: 3.5, cr: 73, ie: 1314, mp: 54, bp: 90, st: 'Gas', bs: 'Covalent Molecular', ions: 'O²⁻', note: 'High electronegativity (3.5) enables hydrogen bonding when bonded directly to hydrogen.' },
  { z: 9, sym: 'F', name: 'Fluorine', mass: 19.0, p: 2, g: 17, row: 2, col: 17, cat: 'halogen', ea: '2,7', en: 4.0, cr: 71, ie: 1681, mp: 53, bp: 85, st: 'Gas', bs: 'Covalent Molecular', ions: 'F⁻', note: 'Most electronegative element (4.0) and strongest non-metal oxidising agent in the electrochemical series.' },
  { z: 10, sym: 'Ne', name: 'Neon', mass: 20.2, p: 2, g: 18, row: 2, col: 18, cat: 'noble-gas', ea: '2,8', en: null, cr: 69, ie: 2081, mp: 25, bp: 27, st: 'Gas', bs: 'Monatomic', note: 'Monatomic gas; no Pauling electronegativity value as it does not normally form covalent bonds.' },

  { z: 11, sym: 'Na', name: 'Sodium', mass: 23.0, p: 3, g: 1, row: 3, col: 1, cat: 'alkali-metal', ea: '2,8,1', en: 0.9, cr: 154, ie: 496, mp: 371, bp: 1156, st: 'Solid', bs: 'Metallic', ions: 'Na⁺', note: 'Extra electron shell compared to Li increases covalent radius and shielding, lowering 1st IE.' },
  { z: 12, sym: 'Mg', name: 'Magnesium', mass: 24.3, p: 3, g: 2, row: 3, col: 2, cat: 'alkaline-earth', ea: '2,8,2', en: 1.2, cr: 130, ie: 738, mp: 923, bp: 1363, st: 'Solid', bs: 'Metallic', ions: 'Mg²⁺', note: 'Stronger metallic bonding than Na due to +2 ion charge and two delocalised electrons per atom.' },
  { z: 13, sym: 'Al', name: 'Aluminium', mass: 27.0, p: 3, g: 13, row: 3, col: 13, cat: 'post-transition', ea: '2,8,3', en: 1.5, cr: 118, ie: 578, mp: 933, bp: 2792, st: 'Solid', bs: 'Metallic', ions: 'Al³⁺', note: 'Forms polar covalent AlCl₃ or ionic Al₂O₃ depending on partner electronegativity difference.' },
  { z: 14, sym: 'Si', name: 'Silicon', mass: 28.1, p: 3, g: 14, row: 3, col: 14, cat: 'metalloid', ea: '2,8,4', en: 1.9, cr: 111, ie: 787, mp: 1687, bp: 3538, st: 'Solid', bs: 'Covalent Network', note: 'Giant covalent network like diamond, giving it the highest melting point in Period 3.' },
  { z: 15, sym: 'P', name: 'Phosphorus', mass: 31.0, p: 3, g: 15, row: 3, col: 15, cat: 'reactive-nonmetal', ea: '2,8,5', en: 2.2, cr: 106, ie: 1012, mp: 317, bp: 554, st: 'Solid', bs: 'Covalent Molecular', ions: 'P³⁻', note: 'White phosphorus exists as P₄ molecules; larger molecule than S₈ is smaller, so P₄ has lower mp than S₈.' },
  { z: 16, sym: 'S', name: 'Sulfur', mass: 32.1, p: 3, g: 16, row: 3, col: 16, cat: 'reactive-nonmetal', ea: '2,8,6', en: 2.5, cr: 102, ie: 1000, mp: 388, bp: 718, st: 'Solid', bs: 'Covalent Molecular', ions: 'S²⁻', note: 'Exists as puckered S₈ rings; 8 atoms give more electrons and stronger London dispersion forces than P₄.' },
  { z: 17, sym: 'Cl', name: 'Chlorine', mass: 35.5, p: 3, g: 17, row: 3, col: 17, cat: 'halogen', ea: '2,8,7', en: 3.0, cr: 99, ie: 1251, mp: 172, bp: 239, st: 'Gas', bs: 'Covalent Molecular', ions: 'Cl⁻', note: 'Diatomic gas (Cl₂); high electronegativity (3.0) produces polar covalent bonds with C and H.' },
  { z: 18, sym: 'Ar', name: 'Argon', mass: 39.9, p: 3, g: 18, row: 3, col: 18, cat: 'noble-gas', ea: '2,8,8', en: null, cr: 97, ie: 1521, mp: 84, bp: 87, st: 'Gas', bs: 'Monatomic', note: 'Monatomic gas with very weak London dispersion forces between single atoms.' },

  { z: 19, sym: 'K', name: 'Potassium', mass: 39.1, p: 4, g: 1, row: 4, col: 1, cat: 'alkali-metal', ea: '2,8,8,1', en: 0.8, cr: 196, ie: 419, mp: 337, bp: 1032, st: 'Solid', bs: 'Metallic', ions: 'K⁺', note: 'Larger radius and greater shielding than Na makes K more reactive and lowers 1st ionisation energy.' },
  { z: 20, sym: 'Ca', name: 'Calcium', mass: 40.1, p: 4, g: 2, row: 4, col: 2, cat: 'alkaline-earth', ea: '2,8,8,2', en: 1.0, cr: 174, ie: 590, mp: 1115, bp: 1757, st: 'Solid', bs: 'Metallic', ions: 'Ca²⁺', note: 'Group 2 alkaline earth metal; forms Ca²⁺ ions.' },
  { z: 21, sym: 'Sc', name: 'Scandium', mass: 45.0, p: 4, g: 3, row: 4, col: 3, cat: 'transition-metal', ea: '2,8,9,2', en: 1.4, cr: 144, ie: 633, mp: 1814, bp: 3109, st: 'Solid', bs: 'Metallic', ions: 'Sc³⁺', note: 'First d-block transition metal in Period 4.' },
  { z: 22, sym: 'Ti', name: 'Titanium', mass: 47.9, p: 4, g: 4, row: 4, col: 4, cat: 'transition-metal', ea: '2,8,10,2', en: 1.5, cr: 136, ie: 659, mp: 1941, bp: 3560, st: 'Solid', bs: 'Metallic', ions: 'Ti³⁺, Ti⁴⁺', note: 'Strong metallic lattice with variable oxidation states.' },
  { z: 23, sym: 'V', name: 'Vanadium', mass: 50.9, p: 4, g: 5, row: 4, col: 5, cat: 'transition-metal', ea: '2,8,11,2', en: 1.6, cr: 125, ie: 651, mp: 2183, bp: 3680, st: 'Solid', bs: 'Metallic', ions: 'V²⁺..V⁵⁺', note: 'V₂O₅ is used industrially as a heterogeneous catalyst in the Contact Process.' },
  { z: 24, sym: 'Cr', name: 'Chromium', mass: 52.0, p: 4, g: 6, row: 4, col: 6, cat: 'transition-metal', ea: '2,8,13,1', en: 1.7, cr: 127, ie: 653, mp: 2180, bp: 2944, st: 'Solid', bs: 'Metallic', ions: 'Cr³⁺, Cr₂O₇²⁻', note: 'Acidified dichromate (Cr₂O₇²⁻, orange) reduces to Cr³⁺ (green) when oxidising alcohols.' },
  { z: 25, sym: 'Mn', name: 'Manganese', mass: 54.9, p: 4, g: 7, row: 4, col: 7, cat: 'transition-metal', ea: '2,8,13,2', en: 1.6, cr: 139, ie: 717, mp: 1519, bp: 2334, st: 'Solid', bs: 'Metallic', ions: 'Mn²⁺, MnO₄⁻', note: 'Permanganate (MnO₄⁻, purple) is a powerful oxidising agent used in redox titrations.' },
  { z: 26, sym: 'Fe', name: 'Iron', mass: 55.8, p: 4, g: 8, row: 4, col: 8, cat: 'transition-metal', ea: '2,8,14,2', en: 1.8, cr: 125, ie: 762, mp: 1811, bp: 3134, st: 'Solid', bs: 'Metallic', ions: 'Fe²⁺, Fe³⁺', note: 'Catalyst in the Haber Process; Fe²⁺/Fe³⁺ redox reactions are classic Higher Chemistry titration targets.' },
  { z: 27, sym: 'Co', name: 'Cobalt', mass: 58.9, p: 4, g: 9, row: 4, col: 9, cat: 'transition-metal', ea: '2,8,15,2', en: 1.9, cr: 126, ie: 760, mp: 1768, bp: 3200, st: 'Solid', bs: 'Metallic', ions: 'Co²⁺, Co³⁺', note: 'Transition metal forming coloured complex ions.' },
  { z: 28, sym: 'Ni', name: 'Nickel', mass: 58.7, p: 4, g: 10, row: 4, col: 10, cat: 'transition-metal', ea: '2,8,16,2', en: 1.9, cr: 121, ie: 737, mp: 1728, bp: 3186, st: 'Solid', bs: 'Metallic', ions: 'Ni²⁺', note: 'Catalyst used in hydrogenation (hardening) of unsaturated vegetable oils into fats.' },
  { z: 29, sym: 'Cu', name: 'Copper', mass: 63.5, p: 4, g: 11, row: 4, col: 11, cat: 'transition-metal', ea: '2,8,18,1', en: 1.9, cr: 138, ie: 745, mp: 1358, bp: 2835, st: 'Solid', bs: 'Metallic', ions: 'Cu⁺, Cu²⁺', note: 'Copper(II) ions in Fehling’s/Benedict’s solution oxidise aldehydes to carboxylic acids (brick-red Cu₂O).' },
  { z: 30, sym: 'Zn', name: 'Zinc', mass: 65.4, p: 4, g: 12, row: 4, col: 12, cat: 'transition-metal', ea: '2,8,18,2', en: 1.7, cr: 131, ie: 906, mp: 693, bp: 1180, st: 'Solid', bs: 'Metallic', ions: 'Zn²⁺', note: 'Common reducing agent in electrochemical cells; standard electrode below H₂.' },
  { z: 31, sym: 'Ga', name: 'Gallium', mass: 69.7, p: 4, g: 13, row: 4, col: 13, cat: 'post-transition', ea: '2,8,18,3', en: 1.8, cr: 126, ie: 579, mp: 303, bp: 2477, st: 'Solid', bs: 'Metallic', ions: 'Ga³⁺', note: 'Low melting point metal (melts at 30 °C).' },
  { z: 32, sym: 'Ge', name: 'Germanium', mass: 72.6, p: 4, g: 14, row: 4, col: 14, cat: 'metalloid', ea: '2,8,18,4', en: 2.0, cr: 122, ie: 762, mp: 1211, bp: 3106, st: 'Solid', bs: 'Covalent Network', note: 'Group 14 metalloid forming a diamond-type covalent network.' },
  { z: 33, sym: 'As', name: 'Arsenic', mass: 74.9, p: 4, g: 15, row: 4, col: 15, cat: 'metalloid', ea: '2,8,18,5', en: 2.2, cr: 119, ie: 947, mp: 1090, bp: 887, st: 'Solid', bs: 'Covalent Molecular', note: 'Group 15 metalloid.' },
  { z: 34, sym: 'Se', name: 'Selenium', mass: 79.0, p: 4, g: 16, row: 4, col: 16, cat: 'reactive-nonmetal', ea: '2,8,18,6', en: 2.6, cr: 116, ie: 941, mp: 494, bp: 958, st: 'Solid', bs: 'Covalent Molecular', ions: 'Se²⁻', note: 'Group 16 non-metal with covalent molecular structure.' },
  { z: 35, sym: 'Br', name: 'Bromine', mass: 79.9, p: 4, g: 17, row: 4, col: 17, cat: 'halogen', ea: '2,8,18,7', en: 2.8, cr: 114, ie: 1140, mp: 266, bp: 332, st: 'Liquid', bs: 'Covalent Molecular', ions: 'Br⁻', note: 'Only non-metal liquid at room temperature; Br₂ water decolourises rapidly with C=C unsaturation.' },
  { z: 36, sym: 'Kr', name: 'Krypton', mass: 83.8, p: 4, g: 18, row: 4, col: 18, cat: 'noble-gas', ea: '2,8,18,8', en: null, cr: 110, ie: 1351, mp: 116, bp: 120, st: 'Gas', bs: 'Monatomic', note: 'Monatomic gas; higher boiling point than Ar due to more electrons and stronger London dispersion forces.' },

  { z: 37, sym: 'Rb', name: 'Rubidium', mass: 85.5, p: 5, g: 1, row: 5, col: 1, cat: 'alkali-metal', ea: '2,8,18,8,1', en: 0.8, cr: 211, ie: 403, mp: 312, bp: 961, st: 'Solid', bs: 'Metallic', ions: 'Rb⁺', note: 'Group 1 alkali metal with low first ionisation energy.' },
  { z: 38, sym: 'Sr', name: 'Strontium', mass: 87.6, p: 5, g: 2, row: 5, col: 2, cat: 'alkaline-earth', ea: '2,8,18,8,2', en: 1.0, cr: 192, ie: 549, mp: 1050, bp: 1655, st: 'Solid', bs: 'Metallic', ions: 'Sr²⁺', note: 'Group 2 metal; gives crimson flame test.' },
  { z: 39, sym: 'Y', name: 'Yttrium', mass: 88.9, p: 5, g: 3, row: 5, col: 3, cat: 'transition-metal', ea: '2,8,18,9,2', en: 1.2, cr: 162, ie: 600, mp: 1799, bp: 3609, st: 'Solid', bs: 'Metallic', ions: 'Y³⁺', note: 'Period 5 d-block transition metal.' },
  { z: 40, sym: 'Zr', name: 'Zirconium', mass: 91.2, p: 5, g: 4, row: 5, col: 4, cat: 'transition-metal', ea: '2,8,18,10,2', en: 1.3, cr: 148, ie: 640, mp: 2128, bp: 4682, st: 'Solid', bs: 'Metallic', note: 'Corrosion-resistant transition metal.' },
  { z: 41, sym: 'Nb', name: 'Niobium', mass: 92.9, p: 5, g: 5, row: 5, col: 5, cat: 'transition-metal', ea: '2,8,18,12,1', en: 1.6, cr: 137, ie: 652, mp: 2750, bp: 5017, st: 'Solid', bs: 'Metallic', note: 'High melting point metallic lattice.' },
  { z: 42, sym: 'Mo', name: 'Molybdenum', mass: 95.9, p: 5, g: 6, row: 5, col: 6, cat: 'transition-metal', ea: '2,8,18,13,1', en: 2.2, cr: 145, ie: 684, mp: 2896, bp: 4912, st: 'Solid', bs: 'Metallic', note: 'Essential trace transition metal in nitrogenase enzymes.' },
  { z: 43, sym: 'Tc', name: 'Technetium', mass: 98.0, p: 5, g: 7, row: 5, col: 7, cat: 'transition-metal', ea: '2,8,18,13,2', en: 1.9, cr: 156, ie: 702, mp: 2430, bp: 4538, st: 'Solid', bs: 'Metallic', note: 'Lightest radioactive element with no stable isotopes.' },
  { z: 44, sym: 'Ru', name: 'Ruthenium', mass: 101.1, p: 5, g: 8, row: 5, col: 8, cat: 'transition-metal', ea: '2,8,18,15,1', en: 2.2, cr: 126, ie: 710, mp: 2607, bp: 4423, st: 'Solid', bs: 'Metallic', note: 'Platinum-group catalytic transition metal.' },
  { z: 45, sym: 'Rh', name: 'Rhodium', mass: 102.9, p: 5, g: 9, row: 5, col: 9, cat: 'transition-metal', ea: '2,8,18,16,1', en: 2.3, cr: 135, ie: 720, mp: 2237, bp: 3968, st: 'Solid', bs: 'Metallic', note: 'Used in catalytic converters to reduce NOₓ emissions.' },
  { z: 46, sym: 'Pd', name: 'Palladium', mass: 106.4, p: 5, g: 10, row: 5, col: 10, cat: 'transition-metal', ea: '2,8,18,18', en: 2.2, cr: 131, ie: 804, mp: 1828, bp: 3236, st: 'Solid', bs: 'Metallic', note: 'Key hydrogenation and catalytic converter metal.' },
  { z: 47, sym: 'Ag', name: 'Silver', mass: 107.9, p: 5, g: 11, row: 5, col: 11, cat: 'transition-metal', ea: '2,8,18,18,1', en: 1.9, cr: 153, ie: 731, mp: 1235, bp: 2435, st: 'Solid', bs: 'Metallic', ions: 'Ag⁺', note: 'Tollens’ reagent contains [Ag(NH₃)₂]⁺ which oxidises aldehydes to form a silver mirror.' },
  { z: 48, sym: 'Cd', name: 'Cadmium', mass: 112.4, p: 5, g: 12, row: 5, col: 12, cat: 'transition-metal', ea: '2,8,18,18,2', en: 1.7, cr: 148, ie: 868, mp: 594, bp: 1040, st: 'Solid', bs: 'Metallic', ions: 'Cd²⁺', note: 'd-block metal with filled d-subshell.' },
  { z: 49, sym: 'In', name: 'Indium', mass: 114.8, p: 5, g: 13, row: 5, col: 13, cat: 'post-transition', ea: '2,8,18,18,3', en: 1.8, cr: 144, ie: 558, mp: 430, bp: 2345, st: 'Solid', bs: 'Metallic', ions: 'In³⁺', note: 'Soft post-transition metal.' },
  { z: 50, sym: 'Sn', name: 'Tin', mass: 118.7, p: 5, g: 14, row: 5, col: 14, cat: 'post-transition', ea: '2,8,18,18,4', en: 2.0, cr: 141, ie: 709, mp: 505, bp: 2875, st: 'Solid', bs: 'Metallic', ions: 'Sn²⁺, Sn⁴⁺', note: 'Group 14 metal.' },
  { z: 51, sym: 'Sb', name: 'Antimony', mass: 121.8, p: 5, g: 15, row: 5, col: 15, cat: 'metalloid', ea: '2,8,18,18,5', en: 2.1, cr: 138, ie: 834, mp: 904, bp: 1860, st: 'Solid', bs: 'Metallic', note: 'Metalloid in Group 15.' },
  { z: 52, sym: 'Te', name: 'Tellurium', mass: 127.6, p: 5, g: 16, row: 5, col: 16, cat: 'metalloid', ea: '2,8,18,18,6', en: 2.1, cr: 135, ie: 869, mp: 723, bp: 1261, st: 'Solid', bs: 'Covalent Network', note: 'Metalloid in Group 16.' },
  { z: 53, sym: 'I', name: 'Iodine', mass: 126.9, p: 5, g: 17, row: 5, col: 17, cat: 'halogen', ea: '2,8,18,18,7', en: 2.6, cr: 133, ie: 1008, mp: 387, bp: 457, st: 'Solid', bs: 'Covalent Molecular', ions: 'I⁻', note: 'Solid at 25 °C because large I₂ molecules have strong London dispersion forces; used in vitamin C redox titrations.' },
  { z: 54, sym: 'Xe', name: 'Xenon', mass: 131.3, p: 5, g: 18, row: 5, col: 18, cat: 'noble-gas', ea: '2,8,18,18,8', en: null, cr: 130, ie: 1170, mp: 161, bp: 165, st: 'Gas', bs: 'Monatomic', note: 'Monatomic gas; can form fluorides under extreme conditions.' },

  { z: 55, sym: 'Cs', name: 'Caesium', mass: 132.9, p: 6, g: 1, row: 6, col: 1, cat: 'alkali-metal', ea: '2,8,18,18,8,1', en: 0.8, cr: 225, ie: 376, mp: 302, bp: 944, st: 'Solid', bs: 'Metallic', ions: 'Cs⁺', note: 'Very large atomic radius and heavy inner-shell shielding gives one of the lowest ionisation energies.' },
  { z: 56, sym: 'Ba', name: 'Barium', mass: 137.3, p: 6, g: 2, row: 6, col: 2, cat: 'alkaline-earth', ea: '2,8,18,18,8,2', en: 0.9, cr: 198, ie: 503, mp: 1000, bp: 2170, st: 'Solid', bs: 'Metallic', ions: 'Ba²⁺', note: 'BaSO₄ precipitate is used in gravimetric sulfate analysis.' },
  // Lanthanides 57-71 -> row 8, col 4-18 (or 3-17)
  { z: 57, sym: 'La', name: 'Lanthanum', mass: 138.9, p: 6, g: 3, row: 8, col: 4, cat: 'lanthanide', ea: '2,8,18,18,9,2', en: 1.1, cr: 169, ie: 538, mp: 1193, bp: 3737, st: 'Solid', bs: 'Metallic', ions: 'La³⁺', note: 'Start of the lanthanide series.' },
  { z: 58, sym: 'Ce', name: 'Cerium', mass: 140.1, p: 6, g: 3, row: 8, col: 5, cat: 'lanthanide', ea: '2,8,18,19,9,2', en: 1.1, cr: 165, ie: 534, mp: 1068, bp: 3716, st: 'Solid', bs: 'Metallic', note: 'Most abundant lanthanide.' },
  { z: 59, sym: 'Pr', name: 'Praseodymium', mass: 140.9, p: 6, g: 3, row: 8, col: 6, cat: 'lanthanide', ea: '2,8,18,21,8,2', en: 1.1, cr: 165, ie: 527, mp: 1208, bp: 3793, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 60, sym: 'Nd', name: 'Neodymium', mass: 144.2, p: 6, g: 3, row: 8, col: 7, cat: 'lanthanide', ea: '2,8,18,22,8,2', en: 1.1, cr: 164, ie: 533, mp: 1297, bp: 3347, st: 'Solid', bs: 'Metallic', note: 'Used in high-strength permanent magnets.' },
  { z: 61, sym: 'Pm', name: 'Promethium', mass: 145.0, p: 6, g: 3, row: 8, col: 8, cat: 'lanthanide', ea: '2,8,18,23,8,2', en: 1.1, cr: 163, ie: 540, mp: 1315, bp: 3273, st: 'Solid', bs: 'Metallic', note: 'Radioactive lanthanide.' },
  { z: 62, sym: 'Sm', name: 'Samarium', mass: 150.4, p: 6, g: 3, row: 8, col: 9, cat: 'lanthanide', ea: '2,8,18,24,8,2', en: 1.2, cr: 162, ie: 545, mp: 1345, bp: 2067, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 63, sym: 'Eu', name: 'Europium', mass: 152.0, p: 6, g: 3, row: 8, col: 10, cat: 'lanthanide', ea: '2,8,18,25,8,2', en: 1.2, cr: 185, ie: 547, mp: 1099, bp: 1802, st: 'Solid', bs: 'Metallic', note: 'Most reactive lanthanide.' },
  { z: 64, sym: 'Gd', name: 'Gadolinium', mass: 157.3, p: 6, g: 3, row: 8, col: 11, cat: 'lanthanide', ea: '2,8,18,25,9,2', en: 1.2, cr: 161, ie: 593, mp: 1585, bp: 3546, st: 'Solid', bs: 'Metallic', note: 'Paramagnetic lanthanide.' },
  { z: 65, sym: 'Tb', name: 'Terbium', mass: 158.9, p: 6, g: 3, row: 8, col: 12, cat: 'lanthanide', ea: '2,8,18,27,8,2', en: 1.2, cr: 159, ie: 566, mp: 1629, bp: 3503, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 66, sym: 'Dy', name: 'Dysprosium', mass: 162.5, p: 6, g: 3, row: 8, col: 13, cat: 'lanthanide', ea: '2,8,18,28,8,2', en: 1.2, cr: 159, ie: 573, mp: 1680, bp: 2840, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 67, sym: 'Ho', name: 'Holmium', mass: 164.9, p: 6, g: 3, row: 8, col: 14, cat: 'lanthanide', ea: '2,8,18,29,8,2', en: 1.2, cr: 158, ie: 581, mp: 1734, bp: 2993, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 68, sym: 'Er', name: 'Erbium', mass: 167.3, p: 6, g: 3, row: 8, col: 15, cat: 'lanthanide', ea: '2,8,18,30,8,2', en: 1.2, cr: 157, ie: 589, mp: 1802, bp: 3141, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 69, sym: 'Tm', name: 'Thulium', mass: 168.9, p: 6, g: 3, row: 8, col: 16, cat: 'lanthanide', ea: '2,8,18,31,8,2', en: 1.3, cr: 156, ie: 597, mp: 1818, bp: 2223, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 70, sym: 'Yb', name: 'Ytterbium', mass: 173.0, p: 6, g: 3, row: 8, col: 17, cat: 'lanthanide', ea: '2,8,18,32,8,2', en: 1.1, cr: 170, ie: 603, mp: 1097, bp: 1469, st: 'Solid', bs: 'Metallic', note: 'Lanthanide metal.' },
  { z: 71, sym: 'Lu', name: 'Lutetium', mass: 175.0, p: 6, g: 3, row: 8, col: 18, cat: 'lanthanide', ea: '2,8,18,32,9,2', en: 1.3, cr: 156, ie: 524, mp: 1925, bp: 3675, st: 'Solid', bs: 'Metallic', note: 'Final lanthanide metal.' },

  { z: 72, sym: 'Hf', name: 'Hafnium', mass: 178.5, p: 6, g: 4, row: 6, col: 4, cat: 'transition-metal', ea: '2,8,18,32,10,2', en: 1.3, cr: 144, ie: 659, mp: 2506, bp: 4876, st: 'Solid', bs: 'Metallic', note: 'Period 6 transition metal.' },
  { z: 73, sym: 'Ta', name: 'Tantalum', mass: 180.9, p: 6, g: 5, row: 6, col: 5, cat: 'transition-metal', ea: '2,8,18,32,11,2', en: 1.5, cr: 138, ie: 761, mp: 3290, bp: 5731, st: 'Solid', bs: 'Metallic', note: 'High-melting transition metal.' },
  { z: 74, sym: 'W', name: 'Tungsten', mass: 183.8, p: 6, g: 6, row: 6, col: 6, cat: 'transition-metal', ea: '2,8,18,32,12,2', en: 2.4, cr: 146, ie: 770, mp: 3695, bp: 5828, st: 'Solid', bs: 'Metallic', note: 'Highest melting point of all pure metals (3695 K).' },
  { z: 75, sym: 'Re', name: 'Rhenium', mass: 186.2, p: 6, g: 7, row: 6, col: 7, cat: 'transition-metal', ea: '2,8,18,32,13,2', en: 1.9, cr: 159, ie: 760, mp: 3459, bp: 5869, st: 'Solid', bs: 'Metallic', note: 'Dense transition metal.' },
  { z: 76, sym: 'Os', name: 'Osmium', mass: 190.2, p: 6, g: 8, row: 6, col: 8, cat: 'transition-metal', ea: '2,8,18,32,14,2', en: 2.2, cr: 128, ie: 840, mp: 3306, bp: 5285, st: 'Solid', bs: 'Metallic', note: 'Densest naturally occurring element.' },
  { z: 77, sym: 'Ir', name: 'Iridium', mass: 192.2, p: 6, g: 9, row: 6, col: 9, cat: 'transition-metal', ea: '2,8,18,32,15,2', en: 2.2, cr: 137, ie: 880, mp: 2719, bp: 4701, st: 'Solid', bs: 'Metallic', note: 'Highly corrosion-resistant metal.' },
  { z: 78, sym: 'Pt', name: 'Platinum', mass: 195.1, p: 6, g: 10, row: 6, col: 10, cat: 'transition-metal', ea: '2,8,18,32,17,1', en: 2.3, cr: 128, ie: 870, mp: 2041, bp: 4098, st: 'Solid', bs: 'Metallic', note: 'Inert electrode & catalyst in the Ostwald Process.' },
  { z: 79, sym: 'Au', name: 'Gold', mass: 197.0, p: 6, g: 11, row: 6, col: 11, cat: 'transition-metal', ea: '2,8,18,32,18,1', en: 2.5, cr: 144, ie: 890, mp: 1337, bp: 3129, st: 'Solid', bs: 'Metallic', ions: 'Au⁺, Au³⁺', note: 'Very unreactive noble metal.' },
  { z: 80, sym: 'Hg', name: 'Mercury', mass: 200.6, p: 6, g: 12, row: 6, col: 12, cat: 'transition-metal', ea: '2,8,18,32,18,2', en: 2.0, cr: 149, ie: 1007, mp: 234, bp: 630, st: 'Liquid', bs: 'Metallic', ions: 'Hg₂²⁺, Hg²⁺', note: 'Only metallic element that is liquid at 25 °C.' },
  { z: 81, sym: 'Tl', name: 'Thallium', mass: 204.4, p: 6, g: 13, row: 6, col: 13, cat: 'post-transition', ea: '2,8,18,32,18,3', en: 1.6, cr: 148, ie: 589, mp: 577, bp: 1746, st: 'Solid', bs: 'Metallic', ions: 'Tl⁺, Tl³⁺', note: 'Post-transition metal.' },
  { z: 82, sym: 'Pb', name: 'Lead', mass: 207.2, p: 6, g: 14, row: 6, col: 14, cat: 'post-transition', ea: '2,8,18,32,18,4', en: 2.3, cr: 147, ie: 716, mp: 601, bp: 2022, st: 'Solid', bs: 'Metallic', ions: 'Pb²⁺, Pb⁴⁺', note: 'Group 14 post-transition metal.' },
  { z: 83, sym: 'Bi', name: 'Bismuth', mass: 209.0, p: 6, g: 15, row: 6, col: 15, cat: 'post-transition', ea: '2,8,18,32,18,5', en: 2.0, cr: 146, ie: 703, mp: 545, bp: 1837, st: 'Solid', bs: 'Metallic', ions: 'Bi³⁺', note: 'Post-transition metal.' },
  { z: 84, sym: 'Po', name: 'Polonium', mass: 209.0, p: 6, g: 16, row: 6, col: 16, cat: 'post-transition', ea: '2,8,18,32,18,6', en: 2.0, cr: 140, ie: 812, mp: 527, bp: 1235, st: 'Solid', bs: 'Metallic', note: 'Radioactive chalcogen.' },
  { z: 85, sym: 'At', name: 'Astatine', mass: 210.0, p: 6, g: 17, row: 6, col: 17, cat: 'halogen', ea: '2,8,18,32,18,7', en: 2.2, cr: 150, ie: 920, mp: 575, bp: 610, st: 'Solid', bs: 'Covalent Molecular', note: 'Rarest naturally occurring halogen.' },
  { z: 86, sym: 'Rn', name: 'Radon', mass: 222.0, p: 6, g: 18, row: 6, col: 18, cat: 'noble-gas', ea: '2,8,18,32,18,8', en: null, cr: 150, ie: 1037, mp: 202, bp: 211, st: 'Gas', bs: 'Monatomic', note: 'Radioactive noble gas.' },

  { z: 87, sym: 'Fr', name: 'Francium', mass: 223.0, p: 7, g: 1, row: 7, col: 1, cat: 'alkali-metal', ea: '2,8,18,32,18,8,1', en: 0.7, cr: 260, ie: 380, mp: 300, bp: 950, st: 'Solid', bs: 'Metallic', note: 'Extremely radioactive alkali metal.' },
  { z: 88, sym: 'Ra', name: 'Radium', mass: 226.0, p: 7, g: 2, row: 7, col: 2, cat: 'alkaline-earth', ea: '2,8,18,32,18,8,2', en: 0.9, cr: 221, ie: 509, mp: 973, bp: 2010, st: 'Solid', bs: 'Metallic', ions: 'Ra²⁺', note: 'Radioactive Group 2 metal.' },
  // Actinides 89-103 -> row 9, col 4-18
  { z: 89, sym: 'Ac', name: 'Actinium', mass: 227.0, p: 7, g: 3, row: 9, col: 4, cat: 'actinide', ea: '2,8,18,32,18,9,2', en: 1.1, cr: 195, ie: 499, mp: 1323, bp: 3471, st: 'Solid', bs: 'Metallic', note: 'Start of the actinide series.' },
  { z: 90, sym: 'Th', name: 'Thorium', mass: 232.0, p: 7, g: 3, row: 9, col: 5, cat: 'actinide', ea: '2,8,18,32,18,10,2', en: 1.3, cr: 180, ie: 587, mp: 2023, bp: 5061, st: 'Solid', bs: 'Metallic', note: 'Radioactive actinide.' },
  { z: 91, sym: 'Pa', name: 'Protactinium', mass: 231.0, p: 7, g: 3, row: 9, col: 6, cat: 'actinide', ea: '2,8,18,32,20,9,2', en: 1.5, cr: 180, ie: 568, mp: 1841, bp: 4300, st: 'Solid', bs: 'Metallic', note: 'Radioactive actinide.' },
  { z: 92, sym: 'U', name: 'Uranium', mass: 238.0, p: 7, g: 3, row: 9, col: 7, cat: 'actinide', ea: '2,8,18,32,21,9,2', en: 1.4, cr: 175, ie: 598, mp: 1405, bp: 4404, st: 'Solid', bs: 'Metallic', note: 'Fissile nuclear fuel element.' },
  { z: 93, sym: 'Np', name: 'Neptunium', mass: 237.0, p: 7, g: 3, row: 9, col: 8, cat: 'actinide', ea: '2,8,18,32,22,9,2', en: 1.4, cr: 175, ie: 605, mp: 917, bp: 4273, st: 'Solid', bs: 'Metallic', note: 'Transuranic actinide.' },
  { z: 94, sym: 'Pu', name: 'Plutonium', mass: 244.0, p: 7, g: 3, row: 9, col: 9, cat: 'actinide', ea: '2,8,18,32,24,8,2', en: 1.3, cr: 175, ie: 585, mp: 913, bp: 3501, st: 'Solid', bs: 'Metallic', note: 'Transuranic actinide.' },
  { z: 95, sym: 'Am', name: 'Americium', mass: 243.0, p: 7, g: 3, row: 9, col: 10, cat: 'actinide', ea: '2,8,18,32,25,8,2', en: 1.3, cr: 175, ie: 578, mp: 1449, bp: 2880, st: 'Solid', bs: 'Metallic', note: 'Used in ionisation smoke detectors.' },
  { z: 96, sym: 'Cm', name: 'Curium', mass: 247.0, p: 7, g: 3, row: 9, col: 11, cat: 'actinide', ea: '2,8,18,32,25,9,2', en: 1.3, cr: 176, ie: 581, mp: 1613, bp: 3383, st: 'Solid', bs: 'Metallic', note: 'Synthetic actinide.' },
  { z: 97, sym: 'Bk', name: 'Berkelium', mass: 247.0, p: 7, g: 3, row: 9, col: 12, cat: 'actinide', ea: '2,8,18,32,27,8,2', en: 1.3, cr: 176, ie: 601, mp: 1259, bp: 2900, st: 'Solid', bs: 'Metallic', note: 'Synthetic actinide.' },
  { z: 98, sym: 'Cf', name: 'Californium', mass: 251.0, p: 7, g: 3, row: 9, col: 13, cat: 'actinide', ea: '2,8,18,32,28,8,2', en: 1.3, cr: 176, ie: 608, mp: 1173, bp: 1743, st: 'Solid', bs: 'Metallic', note: 'Neutron-emitting actinide.' },
  { z: 99, sym: 'Es', name: 'Einsteinium', mass: 252.0, p: 7, g: 3, row: 9, col: 14, cat: 'actinide', ea: '2,8,18,32,29,8,2', en: 1.3, cr: 176, ie: 619, mp: 1133, bp: 1269, st: 'Solid', bs: 'Metallic', note: 'Synthetic actinide.' },
  { z: 100, sym: 'Fm', name: 'Fermium', mass: 257.0, p: 7, g: 3, row: 9, col: 15, cat: 'actinide', ea: '2,8,18,32,30,8,2', en: 1.3, cr: null, ie: 627, mp: 1800, bp: null, st: 'Solid', bs: 'Metallic', note: 'Synthetic actinide.' },
  { z: 101, sym: 'Md', name: 'Mendelevium', mass: 258.0, p: 7, g: 3, row: 9, col: 16, cat: 'actinide', ea: '2,8,18,32,31,8,2', en: 1.3, cr: null, ie: 635, mp: 1100, bp: null, st: 'Solid', bs: 'Metallic', note: 'Named after Dmitri Mendeleev.' },
  { z: 102, sym: 'No', name: 'Nobelium', mass: 259.0, p: 7, g: 3, row: 9, col: 17, cat: 'actinide', ea: '2,8,18,32,32,8,2', en: 1.3, cr: null, ie: 642, mp: 1100, bp: null, st: 'Solid', bs: 'Metallic', note: 'Synthetic actinide.' },
  { z: 103, sym: 'Lr', name: 'Lawrencium', mass: 266.0, p: 7, g: 3, row: 9, col: 18, cat: 'actinide', ea: '2,8,18,32,32,8,3', en: 1.3, cr: null, ie: 470, mp: 1900, bp: null, st: 'Solid', bs: 'Metallic', note: 'Final actinide element.' },

  { z: 104, sym: 'Rf', name: 'Rutherfordium', mass: 267.0, p: 7, g: 4, row: 7, col: 4, cat: 'transition-metal', ea: '2,8,18,32,32,10,2', en: null, cr: null, ie: 580, mp: null, bp: null, st: 'Solid', bs: 'Metallic', note: 'Superheavy synthetic transition metal.' },
  { z: 105, sym: 'Db', name: 'Dubnium', mass: 268.0, p: 7, g: 5, row: 7, col: 5, cat: 'transition-metal', ea: '2,8,18,32,32,11,2', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Metallic', note: 'Synthetic Group 5 element.' },
  { z: 106, sym: 'Sg', name: 'Seaborgium', mass: 269.0, p: 7, g: 6, row: 7, col: 6, cat: 'transition-metal', ea: '2,8,18,32,32,12,2', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Metallic', note: 'Synthetic Group 6 element.' },
  { z: 107, sym: 'Bh', name: 'Bohrium', mass: 270.0, p: 7, g: 7, row: 7, col: 7, cat: 'transition-metal', ea: '2,8,18,32,32,13,2', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Metallic', note: 'Synthetic Group 7 element.' },
  { z: 108, sym: 'Hs', name: 'Hassium', mass: 277.0, p: 7, g: 8, row: 7, col: 8, cat: 'transition-metal', ea: '2,8,18,32,32,14,2', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Metallic', note: 'Synthetic Group 8 element.' },
  { z: 109, sym: 'Mt', name: 'Meitnerium', mass: 278.0, p: 7, g: 9, row: 7, col: 9, cat: 'transition-metal', ea: '2,8,18,32,32,15,2', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 9 element.' },
  { z: 110, sym: 'Ds', name: 'Darmstadtium', mass: 281.0, p: 7, g: 10, row: 7, col: 10, cat: 'transition-metal', ea: '2,8,18,32,32,17,1', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 10 element.' },
  { z: 111, sym: 'Rg', name: 'Roentgenium', mass: 282.0, p: 7, g: 11, row: 7, col: 11, cat: 'transition-metal', ea: '2,8,18,32,32,18,1', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 11 element.' },
  { z: 112, sym: 'Cn', name: 'Copernicium', mass: 285.0, p: 7, g: 12, row: 7, col: 12, cat: 'transition-metal', ea: '2,8,18,32,32,18,2', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Liquid', bs: 'Unknown', note: 'Synthetic Group 12 element.' },
  { z: 113, sym: 'Nh', name: 'Nihonium', mass: 286.0, p: 7, g: 13, row: 7, col: 13, cat: 'post-transition', ea: '2,8,18,32,32,18,3', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 13 element.' },
  { z: 114, sym: 'Fl', name: 'Flerovium', mass: 289.0, p: 7, g: 14, row: 7, col: 14, cat: 'post-transition', ea: '2,8,18,32,32,18,4', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 14 element.' },
  { z: 115, sym: 'Mc', name: 'Moscovium', mass: 290.0, p: 7, g: 15, row: 7, col: 15, cat: 'post-transition', ea: '2,8,18,32,32,18,5', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 15 element.' },
  { z: 116, sym: 'Lv', name: 'Livermorium', mass: 293.0, p: 7, g: 16, row: 7, col: 16, cat: 'post-transition', ea: '2,8,18,32,32,18,6', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 16 element.' },
  { z: 117, sym: 'Ts', name: 'Tennessine', mass: 294.0, p: 7, g: 17, row: 7, col: 17, cat: 'halogen', ea: '2,8,18,32,32,18,7', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Synthetic Group 17 element.' },
  { z: 118, sym: 'Og', name: 'Oganesson', mass: 294.0, p: 7, g: 18, row: 7, col: 18, cat: 'noble-gas', ea: '2,8,18,32,32,18,8', en: null, cr: null, ie: null, mp: null, bp: null, st: 'Solid', bs: 'Unknown', note: 'Heaviest synthetic element in Group 18.' },
];

export const ELEMENTS: ChemicalElement[] = RAW_ELEMENTS.map((e) => ({
  atomicNumber: e.z,
  symbol: e.sym,
  name: e.name,
  atomicMass: e.mass,
  period: e.p,
  group: e.g,
  gridRow: e.row,
  gridCol: e.col,
  category: e.cat,
  electronArrangement: e.ea,
  electronegativity: e.en,
  covalentRadius: e.cr,
  firstIonisationEnergy: e.ie,
  meltingPointK: e.mp,
  boilingPointK: e.bp,
  stateAt25C: e.st,
  bondingStructure: e.bs,
  commonIons: e.ions,
  sqaNote: e.note,
}));

export const CATEGORY_LABELS: Record<ElementCategory, string> = {
  'alkali-metal': 'Alkali Metal',
  'alkaline-earth': 'Alkaline Earth',
  'transition-metal': 'Transition Metal',
  'post-transition': 'Post-Transition Metal',
  metalloid: 'Metalloid',
  'reactive-nonmetal': 'Non-Metal',
  halogen: 'Halogen',
  'noble-gas': 'Noble Gas',
  lanthanide: 'Lanthanide',
  actinide: 'Actinide',
};

export function isMetallicCategory(cat: ElementCategory): boolean {
  return (
    cat === 'alkali-metal' ||
    cat === 'alkaline-earth' ||
    cat === 'transition-metal' ||
    cat === 'post-transition' ||
    cat === 'lanthanide' ||
    cat === 'actinide'
  );
}
