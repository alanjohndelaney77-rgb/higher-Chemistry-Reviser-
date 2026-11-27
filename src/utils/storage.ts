import { MockExamRecord, QuestionAttempt, StudentProgress } from '../types/chemistry';

const STORAGE_KEY = 'higherchem_sqa_progress_v1';

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getRelativeDateIso(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialProgress(): StudentProgress {
  const d14 = getRelativeDateIso(14);
  const d7 = getRelativeDateIso(7);
  const d3 = getRelativeDateIso(3);
  const d2 = getRelativeDateIso(2);
  const d1 = getRelativeDateIso(1);

  return {
    questionStats: {
      'u1-per-01': { attempts: 2, correct: 2, lastAnsweredIso: d2 },
      'u1-per-04': { attempts: 1, correct: 1, lastAnsweredIso: d2 },
      'u1-bond-01': { attempts: 2, correct: 2, lastAnsweredIso: d1 },
      'u1-bond-02': { attempts: 2, correct: 1, lastAnsweredIso: d1 },
      'u1-redox-01': { attempts: 1, correct: 1, lastAnsweredIso: d1 },
      'u2-ester-01': { attempts: 2, correct: 2, lastAnsweredIso: d3 },
      'u2-fat-01': { attempts: 1, correct: 1, lastAnsweredIso: d3 },
      'u2-ox-01': { attempts: 2, correct: 1, lastAnsweredIso: d2 },
      'u3-mol-01': { attempts: 2, correct: 2, lastAnsweredIso: d1 },
      'u3-eng-01': { attempts: 2, correct: 0, lastAnsweredIso: d1 },
      'u3-eq-01': { attempts: 1, correct: 1, lastAnsweredIso: d1 },
      'res-01': { attempts: 1, correct: 1, lastAnsweredIso: d2 },
    },
    mockExams: [
      {
        id: 'seed-mock-1',
        title: 'Baseline Diagnostic Paper 1',
        dateIso: d14,
        mode: 'manual',
        totalMarks: 25,
        earnedMarks: 13,
        percentage: 52,
        grade: 'C',
        durationSeconds: 2100,
        unitBreakdown: {
          unit1: { earned: 5, total: 8 },
          unit2: { earned: 4, total: 8 },
          unit3: { earned: 3, total: 6 },
          researching: { earned: 1, total: 3 },
        },
      },
      {
        id: 'seed-mock-2',
        title: 'October Prelim Paper 1',
        dateIso: d7,
        mode: 'manual',
        totalMarks: 25,
        earnedMarks: 16,
        percentage: 64,
        grade: 'B',
        durationSeconds: 1980,
        unitBreakdown: {
          unit1: { earned: 6, total: 8 },
          unit2: { earned: 5, total: 8 },
          unit3: { earned: 3, total: 6 },
          researching: { earned: 2, total: 3 },
        },
      },
      {
        id: 'seed-mock-3',
        title: 'Quick Timed Practice',
        dateIso: d2,
        mode: 'manual',
        totalMarks: 15,
        earnedMarks: 11,
        percentage: 73,
        grade: 'A',
        durationSeconds: 1020,
        unitBreakdown: {
          unit1: { earned: 4, total: 5 },
          unit2: { earned: 4, total: 5 },
          unit3: { earned: 2, total: 3 },
          researching: { earned: 1, total: 2 },
        },
      },
    ],
    dailyLog: {
      [d3]: 6,
      [d2]: 10,
      [d1]: 8,
    },
    dailyGoal: 10,
    recentQuizScores: [
      {
        id: 'seed-q-1',
        dateIso: d2,
        unitLabel: 'Unit 1 · Periodicity & Bonding',
        earned: 4,
        total: 5,
        percentage: 80,
      },
      {
        id: 'seed-q-2',
        dateIso: d1,
        unitLabel: 'Unit 3 · Chemical Energy',
        earned: 3,
        total: 5,
        percentage: 60,
      },
    ],
  };
}

export function loadProgress(): StudentProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialProgress();
      saveProgress(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as StudentProgress;
    if (!parsed || typeof parsed !== 'object' || !parsed.questionStats || !Array.isArray(parsed.mockExams)) {
      const initial = createInitialProgress();
      saveProgress(initial);
      return initial;
    }
    return parsed;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: StudentProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function recordQuizAttempts(
  prev: StudentProgress,
  attempts: QuestionAttempt[],
  unitLabel: string
): StudentProgress {
  const today = getTodayIso();
  const nextStats = { ...prev.questionStats };
  let earned = 0;

  for (const att of attempts) {
    const existing = nextStats[att.questionId] ?? {
      attempts: 0,
      correct: 0,
      lastAnsweredIso: today,
    };
    nextStats[att.questionId] = {
      attempts: existing.attempts + 1,
      correct: existing.correct + (att.isCorrect ? 1 : 0),
      lastAnsweredIso: today,
    };
    if (att.isCorrect) earned += 1;
  }

  const total = attempts.length;
  const percentage = total > 0 ? Math.round((earned / total) * 100) : 0;

  const next: StudentProgress = {
    ...prev,
    questionStats: nextStats,
    dailyLog: {
      ...prev.dailyLog,
      [today]: (prev.dailyLog[today] ?? 0) + total,
    },
    recentQuizScores: [
      {
        id: `quiz-${Date.now()}`,
        dateIso: today,
        unitLabel,
        earned,
        total,
        percentage,
      },
      ...prev.recentQuizScores,
    ].slice(0, 12),
  };

  saveProgress(next);
  return next;
}

export function recordMockExam(prev: StudentProgress, mock: MockExamRecord): StudentProgress {
  const today = getTodayIso();
  const nextStats = { ...prev.questionStats };

  if (mock.attempts && mock.attempts.length > 0) {
    for (const att of mock.attempts) {
      if (att.selectedIndex < 0) continue;
      const existing = nextStats[att.questionId] ?? {
        attempts: 0,
        correct: 0,
        lastAnsweredIso: today,
      };
      nextStats[att.questionId] = {
        attempts: existing.attempts + 1,
        correct: existing.correct + (att.isCorrect ? 1 : 0),
        lastAnsweredIso: today,
      };
    }
  }

  const answeredCount = mock.attempts ? mock.attempts.filter((a) => a.selectedIndex >= 0).length : 0;

  const next: StudentProgress = {
    ...prev,
    questionStats: nextStats,
    mockExams: [...prev.mockExams, mock],
    dailyLog:
      answeredCount > 0
        ? {
            ...prev.dailyLog,
            [today]: (prev.dailyLog[today] ?? 0) + answeredCount,
          }
        : prev.dailyLog,
  };

  saveProgress(next);
  return next;
}

export function deleteMockExam(prev: StudentProgress, mockId: string): StudentProgress {
  const next: StudentProgress = {
    ...prev,
    mockExams: prev.mockExams.filter((m) => m.id !== mockId),
  };
  saveProgress(next);
  return next;
}

export function updateDailyGoal(prev: StudentProgress, goal: number): StudentProgress {
  const next: StudentProgress = {
    ...prev,
    dailyGoal: Math.max(5, Math.min(50, goal)),
  };
  saveProgress(next);
  return next;
}

export function resetProgressToClean(): StudentProgress {
  const clean: StudentProgress = {
    questionStats: {},
    mockExams: [],
    dailyLog: {},
    dailyGoal: 10,
    recentQuizScores: [],
  };
  saveProgress(clean);
  return clean;
}
