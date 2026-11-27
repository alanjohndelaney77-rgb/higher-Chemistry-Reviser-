import {
  BondingStructureType,
  MockExamRecord,
  QuestionAttempt,
  QuizQuestion,
  SqaGrade,
  SqaUnitId,
  StudentProgress,
} from '../types/chemistry';

export function calculateSqaGrade(percentage: number): SqaGrade {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  if (clamped >= 70) return 'A';
  if (clamped >= 60) return 'B';
  if (clamped >= 50) return 'C';
  if (clamped >= 40) return 'D';
  return 'No Award';
}

export function getGradeBoundaryDescription(grade: SqaGrade): string {
  switch (grade) {
    case 'A':
      return '70%+ · Upper Band';
    case 'B':
      return '60–69% · Solid Pass';
    case 'C':
      return '50–59% · Pass Band';
    case 'D':
      return '40–49% · Marginal';
    case 'No Award':
      return 'Below 40% · Needs Revision';
  }
}

export interface BondingPrediction {
  difference: number | null;
  type: 'Non-polar Covalent' | 'Polar Covalent' | 'Ionic' | 'Metallic' | 'No Bond (Noble Gas)' | 'Insufficient Data';
  explanation: string;
}

export function predictBondingFromElectronegativity(
  en1: number | null,
  en2: number | null,
  isMetal1: boolean,
  isMetal2: boolean,
  isNobleGas1 = false,
  isNobleGas2 = false
): BondingPrediction {
  if (isNobleGas1 || isNobleGas2) {
    return {
      difference: null,
      type: 'No Bond (Noble Gas)',
      explanation: 'Noble gases already have a full outer energy level and exist as monatomic gases.',
    };
  }

  if (isMetal1 && isMetal2) {
    return {
      difference: en1 !== null && en2 !== null ? Number(Math.abs(en1 - en2).toFixed(2)) : null,
      type: 'Metallic',
      explanation: 'Two metal elements form a metallic lattice with positive ions in a sea of delocalised electrons.',
    };
  }

  if (en1 === null || en2 === null) {
    return {
      difference: null,
      type: 'Insufficient Data',
      explanation: 'Electronegativity values are not defined for one or both selected elements.',
    };
  }

  const diff = Number(Math.abs(en1 - en2).toFixed(2));

  if ((isMetal1 !== isMetal2) && diff >= 1.5) {
    return {
      difference: diff,
      type: 'Ionic',
      explanation: `Large electronegativity difference (${diff}) between a metal and non-metal leads to electron transfer and an ionic lattice.`,
    };
  }

  if (diff >= 1.7) {
    return {
      difference: diff,
      type: 'Ionic',
      explanation: `Electronegativity difference of ${diff} is large enough that electrons are transferred to form oppositely charged ions.`,
    };
  }

  if (diff >= 0.4) {
    return {
      difference: diff,
      type: 'Polar Covalent',
      explanation: `Electronegativity difference of ${diff} causes unequal sharing of bonding electrons, creating partial δ+ and δ- charges.`,
    };
  }

  return {
    difference: diff,
    type: 'Non-polar Covalent',
    explanation: `Electronegativity difference of ${diff} is very small (or zero), so bonding electrons are shared equally.`,
  };
}

export interface UnitMasterySummary {
  unit: SqaUnitId;
  attemptedCount: number;
  totalQuestionsInBank: number;
  accuracyPercent: number;
  coveragePercent: number;
  masteryPercent: number;
}

export function calculateUnitMastery(
  progress: StudentProgress,
  allQuestions: QuizQuestion[]
): Record<SqaUnitId, UnitMasterySummary> {
  const units: SqaUnitId[] = ['unit1', 'unit2', 'unit3', 'researching'];
  const result = {} as Record<SqaUnitId, UnitMasterySummary>;

  for (const unit of units) {
    const unitQuestions = allQuestions.filter((q) => q.unit === unit);
    let attemptedCount = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;

    for (const q of unitQuestions) {
      const stat = progress.questionStats[q.id];
      if (stat && stat.attempts > 0) {
        attemptedCount += 1;
        totalAttempts += stat.attempts;
        totalCorrect += stat.correct;
      }
    }

    const totalQuestionsInBank = unitQuestions.length;
    const accuracyPercent =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    const coveragePercent =
      totalQuestionsInBank > 0
        ? Math.round((attemptedCount / totalQuestionsInBank) * 100)
        : 0;

    // Mastery blends accuracy (70%) and topic coverage (30%) so both accuracy and breadth matter
    const masteryPercent =
      attemptedCount === 0
        ? 0
        : Math.round(accuracyPercent * 0.7 + coveragePercent * 0.3);

    result[unit] = {
      unit,
      attemptedCount,
      totalQuestionsInBank,
      accuracyPercent,
      coveragePercent,
      masteryPercent,
    };
  }

  return result;
}

export function shuffleArray<T>(items: readonly T[], randomFn: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions(
  question: QuizQuestion,
  randomFn: () => number = Math.random
): QuizQuestion {
  const indexed = question.options.map((text, origIdx) => ({
    text,
    feedback: question.optionFeedback[origIdx],
    isCorrect: origIdx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed, randomFn);
  const newCorrectIndex = shuffled.findIndex((item) => item.isCorrect);

  return {
    ...question,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    optionFeedback: [
      shuffled[0].feedback,
      shuffled[1].feedback,
      shuffled[2].feedback,
      shuffled[3].feedback,
    ],
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}

export function selectQuizQuestions(
  allQuestions: QuizQuestion[],
  unitFilter: SqaUnitId | 'all',
  count: number,
  prioritiseWeakStats?: StudentProgress['questionStats'],
  randomFn: () => number = Math.random
): QuizQuestion[] {
  const pool =
    unitFilter === 'all'
      ? [...allQuestions]
      : allQuestions.filter((q) => q.unit === unitFilter);

  if (pool.length === 0) return [];

  let ordered: QuizQuestion[];

  if (prioritiseWeakStats) {
    // Group into randomized tiers so weak/unseen questions surface more often while order stays random
    const weakOrUnseen: QuizQuestion[] = [];
    const mastered: QuizQuestion[] = [];

    for (const q of pool) {
      const stat = prioritiseWeakStats[q.id];
      const accuracy = stat && stat.attempts > 0 ? stat.correct / stat.attempts : -1;
      if (accuracy < 0.75) {
        weakOrUnseen.push(q);
      } else {
        mastered.push(q);
      }
    }

    const shuffledPrimary = shuffleArray(weakOrUnseen, randomFn);
    const shuffledMastered = shuffleArray(mastered, randomFn);
    ordered = [...shuffledPrimary, ...shuffledMastered];

    // If primary tier is large, also mix in ~20% mastered questions randomly for spaced repetition
    if (shuffledPrimary.length >= count && shuffledMastered.length > 0) {
      const mixedPool = shuffleArray(
        [...shuffledPrimary.slice(0, Math.max(1, count - 1)), ...shuffledMastered.slice(0, Math.max(1, Math.ceil(count * 0.2)))],
        randomFn
      );
      ordered = mixedPool;
    }
  } else {
    ordered = shuffleArray(pool, randomFn);
  }

  return ordered
    .slice(0, Math.min(count, ordered.length))
    .map((q) => shuffleQuestionOptions(q, randomFn));
}

export function scoreAssessment(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>,
  title: string,
  durationSeconds: number,
  dateIso: string
): MockExamRecord {
  const unitBreakdown: Record<SqaUnitId, { earned: number; total: number }> = {
    unit1: { earned: 0, total: 0 },
    unit2: { earned: 0, total: 0 },
    unit3: { earned: 0, total: 0 },
    researching: { earned: 0, total: 0 },
  };

  let earnedMarks = 0;
  const attempts: QuestionAttempt[] = [];

  for (const q of questions) {
    const selectedIndex = selectedAnswers[q.id] ?? -1;
    const isCorrect = selectedIndex === q.correctIndex;
    unitBreakdown[q.unit].total += 1;
    if (isCorrect) {
      earnedMarks += 1;
      unitBreakdown[q.unit].earned += 1;
    }
    attempts.push({
      questionId: q.id,
      unit: q.unit,
      topic: q.topic,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      selectedOptionText: selectedIndex >= 0 ? q.options[selectedIndex] : undefined,
      correctOptionText: q.options[q.correctIndex],
      feedbackText:
        selectedIndex >= 0
          ? q.optionFeedback[selectedIndex]
          : 'No option was selected before the mock was submitted.',
    });
  }

  const totalMarks = questions.length;
  const percentage = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0;

  return {
    id: `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    dateIso,
    mode: 'interactive',
    totalMarks,
    earnedMarks,
    percentage,
    grade: calculateSqaGrade(percentage),
    durationSeconds,
    unitBreakdown,
    attempts,
  };
}

export function calculateStudyStreak(
  dailyLog: Record<string, number>,
  todayIso: string
): number {
  const parseIso = (iso: string): Date => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  };

  const formatIso = (date: Date): string => date.toISOString().slice(0, 10);

  let streak = 0;
  let cursor = parseIso(todayIso);

  // If today has 0 questions yet, check if yesterday started an active streak
  if (!dailyLog[todayIso] || dailyLog[todayIso] <= 0) {
    cursor = new Date(cursor.getTime() - 86400000);
  }

  while (true) {
    const key = formatIso(cursor);
    if (dailyLog[key] && dailyLog[key] > 0) {
      streak += 1;
      cursor = new Date(cursor.getTime() - 86400000);
    } else {
      break;
    }
  }

  return streak;
}

export interface ChemToken {
  type: 'text' | 'sub' | 'sup';
  value: string;
}

/**
 * Safely parses inline chemical notation such as:
 * "H_2O", "Cr_2O_7^{2-}", "MnO_4^-", "CO_2", "->", "<=>"
 * into structured tokens for safe React rendering (no HTML injection).
 */
export function parseChemicalTokens(input: string): ChemToken[] {
  const normalized = input
    .replaceAll('<=>', '⇌')
    .replaceAll('->', '→')
    .replaceAll('Delta', 'Δ');

  const tokens: ChemToken[] = [];
  let i = 0;
  let buffer = '';

  const flushBuffer = () => {
    if (buffer.length > 0) {
      tokens.push({ type: 'text', value: buffer });
      buffer = '';
    }
  };

  while (i < normalized.length) {
    const ch = normalized[i];
    if ((ch === '_' || ch === '^') && i + 1 < normalized.length) {
      flushBuffer();
      const type = ch === '_' ? 'sub' : 'sup';
      if (normalized[i + 1] === '{') {
        const closeIdx = normalized.indexOf('}', i + 2);
        if (closeIdx !== -1) {
          tokens.push({ type, value: normalized.slice(i + 2, closeIdx) });
          i = closeIdx + 1;
          continue;
        }
      }
      // Single-token sub/sup (digits or charge symbols)
      let j = i + 1;
      if (type === 'sub') {
        while (j < normalized.length && /[0-9]/.test(normalized[j])) {
          j++;
        }
      } else {
        while (j < normalized.length && /[0-9+-]/.test(normalized[j])) {
          j++;
        }
      }
      if (j > i + 1) {
        tokens.push({ type, value: normalized.slice(i + 1, j) });
        i = j;
        continue;
      }
    }
    buffer += ch;
    i++;
  }

  flushBuffer();
  return tokens;
}

export function getBondingColorClass(structure: BondingStructureType): string {
  switch (structure) {
    case 'Monatomic':
      return 'bg-violet-950/90 text-violet-100 border-violet-600/80 hover:border-violet-400';
    case 'Covalent Molecular':
      return 'bg-sky-950/90 text-sky-100 border-sky-600/80 hover:border-sky-400';
    case 'Covalent Network':
      return 'bg-amber-950/90 text-amber-100 border-amber-600/80 hover:border-amber-400';
    case 'Metallic':
      return 'bg-emerald-950/90 text-emerald-100 border-emerald-600/80 hover:border-emerald-400';
    default:
      return 'bg-slate-900/90 text-slate-200 border-slate-600 hover:border-slate-400';
  }
}
