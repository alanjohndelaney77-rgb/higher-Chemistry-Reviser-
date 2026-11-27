export type SqaUnitId =
  | 'unit1'
  | 'unit2'
  | 'unit3'
  | 'researching';

export interface SqaUnitMeta {
  id: SqaUnitId;
  shortName: string;
  title: string;
  subtitle: string;
  topics: string[];
}

export type ElementCategory =
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'transition-metal'
  | 'post-transition'
  | 'metalloid'
  | 'reactive-nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type BondingStructureType =
  | 'Monatomic'
  | 'Covalent Molecular'
  | 'Covalent Network'
  | 'Metallic'
  | 'Unknown';

export interface ChemicalElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  atomicMass: number;
  period: number;
  group: number; // 1-18, or 3 for lanthanides/actinides
  gridRow: number; // 1-9 (8 = lanthanides, 9 = actinides)
  gridCol: number; // 1-18
  category: ElementCategory;
  electronArrangement: string;
  electronegativity: number | null; // Pauling (SQA Data Booklet)
  covalentRadius: number | null; // pm (SQA Data Booklet)
  firstIonisationEnergy: number | null; // kJ mol-1 (SQA Data Booklet)
  meltingPointK: number | null;
  boilingPointK: number | null;
  stateAt25C: 'Solid' | 'Liquid' | 'Gas';
  bondingStructure: BondingStructureType;
  commonIons?: string;
  sqaNote: string;
}

export interface QuizQuestion {
  id: string;
  unit: SqaUnitId;
  topic: string;
  difficulty: 'Core' | 'Higher A/B';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  optionFeedback: [string, string, string, string];
  dataBookletHint: string;
}

export type SqaGrade = 'A' | 'B' | 'C' | 'D' | 'No Award';

export interface QuestionAttempt {
  questionId: string;
  unit: SqaUnitId;
  topic: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  selectedOptionText?: string;
  correctOptionText?: string;
  feedbackText?: string;
}

export interface MockExamRecord {
  id: string;
  title: string;
  dateIso: string; // YYYY-MM-DD
  mode: 'interactive' | 'manual';
  totalMarks: number;
  earnedMarks: number;
  percentage: number;
  grade: SqaGrade;
  durationSeconds: number;
  unitBreakdown: Record<SqaUnitId, { earned: number; total: number }>;
  attempts?: QuestionAttempt[];
}

export interface DailyStudyLog {
  [dateIso: string]: number; // number of questions answered on that day
}

export interface StudentProgress {
  questionStats: Record<
    string,
    {
      attempts: number;
      correct: number;
      lastAnsweredIso: string;
    }
  >;
  mockExams: MockExamRecord[];
  dailyLog: DailyStudyLog;
  dailyGoal: number;
  recentQuizScores: Array<{
    id: string;
    dateIso: string;
    unitLabel: string;
    earned: number;
    total: number;
    percentage: number;
  }>;
}

export type AppView = 'overview' | 'quizzes' | 'periodic-table' | 'mocks';
