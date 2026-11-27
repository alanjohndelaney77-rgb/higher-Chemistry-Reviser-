import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSqaGrade,
  predictBondingFromElectronegativity,
  calculateUnitMastery,
  selectQuizQuestions,
  scoreAssessment,
  calculateStudyStreak,
  parseChemicalTokens,
} from './chemistryLogic';
import { ELEMENTS } from '../data/elements';
import { QUIZ_QUESTIONS } from '../data/questions';
import { StudentProgress } from '../types/chemistry';

test('calculateSqaGrade follows SQA Higher grade boundaries', () => {
  assert.equal(calculateSqaGrade(85), 'A');
  assert.equal(calculateSqaGrade(70), 'A');
  assert.equal(calculateSqaGrade(69), 'B');
  assert.equal(calculateSqaGrade(60), 'B');
  assert.equal(calculateSqaGrade(55), 'C');
  assert.equal(calculateSqaGrade(50), 'C');
  assert.equal(calculateSqaGrade(42), 'D');
  assert.equal(calculateSqaGrade(40), 'D');
  assert.equal(calculateSqaGrade(39), 'No Award');
  assert.equal(calculateSqaGrade(0), 'No Award');
});

test('predictBondingFromElectronegativity distinguishes ionic, polar covalent, non-polar covalent, and metallic', () => {
  // Na (0.9, metal) + Cl (3.0, non-metal) => Ionic
  const nacl = predictBondingFromElectronegativity(0.9, 3.0, true, false, false, false);
  assert.equal(nacl.type, 'Ionic');
  assert.equal(nacl.difference, 2.1);

  // H (2.2) + Cl (3.0) => Polar Covalent (0.8)
  const hcl = predictBondingFromElectronegativity(2.2, 3.0, false, false, false, false);
  assert.equal(hcl.type, 'Polar Covalent');
  assert.equal(hcl.difference, 0.8);

  // C (2.5) + H (2.2) => Non-polar Covalent (0.3)
  const ch = predictBondingFromElectronegativity(2.5, 2.2, false, false, false, false);
  assert.equal(ch.type, 'Non-polar Covalent');
  assert.equal(ch.difference, 0.3);

  // Fe + Cu => Metallic
  const fecu = predictBondingFromElectronegativity(1.8, 1.9, true, true, false, false);
  assert.equal(fecu.type, 'Metallic');

  // Neon + anything => No Bond
  const ne = predictBondingFromElectronegativity(null, 4.0, false, false, true, false);
  assert.equal(ne.type, 'No Bond (Noble Gas)');
});

test('calculateUnitMastery computes per-unit mastery and accuracy accurately', () => {
  const sampleProgress: StudentProgress = {
    questionStats: {
      'u1-per-01': { attempts: 2, correct: 2, lastAnsweredIso: '2026-11-26' },
      'u1-per-02': { attempts: 2, correct: 1, lastAnsweredIso: '2026-11-26' },
    },
    mockExams: [],
    dailyLog: {},
    dailyGoal: 10,
    recentQuizScores: [],
  };

  const mastery = calculateUnitMastery(sampleProgress, QUIZ_QUESTIONS);
  assert.equal(mastery.unit1.attemptedCount, 2);
  assert.equal(mastery.unit1.accuracyPercent, 75);
  assert.ok(mastery.unit1.masteryPercent > 0);
  assert.equal(mastery.unit2.attemptedCount, 0);
  assert.equal(mastery.unit2.masteryPercent, 0);
});

test('selectQuizQuestions filters by unit, respects count, and randomizes questions & options cleanly', () => {
  const makeRng = (seed: number) => {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  };

  const u2 = selectQuizQuestions(QUIZ_QUESTIONS, 'unit2', 5, undefined, makeRng(42));
  assert.equal(u2.length, 5);
  assert.ok(u2.every((q) => q.unit === 'unit2'));

  const runA = selectQuizQuestions(QUIZ_QUESTIONS, 'all', 12, undefined, makeRng(11));
  const runB = selectQuizQuestions(QUIZ_QUESTIONS, 'all', 12, undefined, makeRng(99));
  assert.equal(runA.length, 12);
  assert.equal(runB.length, 12);
  assert.notDeepEqual(
    runA.map((q) => q.id),
    runB.map((q) => q.id)
  );

  // Verify shuffled options stay aligned with original correct option text & feedback
  for (const shuffledQ of runA) {
    const orig = QUIZ_QUESTIONS.find((q) => q.id === shuffledQ.id)!;
    assert.equal(
      shuffledQ.options[shuffledQ.correctIndex],
      orig.options[orig.correctIndex]
    );
    assert.equal(
      shuffledQ.optionFeedback[shuffledQ.correctIndex],
      orig.optionFeedback[orig.correctIndex]
    );
  }
});

test('scoreAssessment calculates earned marks, percentage, grade, unit breakdown, and wrong-answer feedback', () => {
  const subset = QUIZ_QUESTIONS.slice(0, 4);
  const wrongIdx = (subset[3].correctIndex + 1) % 4;
  const answers: Record<string, number> = {
    [subset[0].id]: subset[0].correctIndex,
    [subset[1].id]: subset[1].correctIndex,
    [subset[2].id]: subset[2].correctIndex,
    [subset[3].id]: wrongIdx,
  };

  const result = scoreAssessment(subset, answers, 'Unit 1 Mini Mock', 120, '2026-11-27');
  assert.equal(result.earnedMarks, 3);
  assert.equal(result.totalMarks, 4);
  assert.equal(result.percentage, 75);
  assert.equal(result.grade, 'A');
  assert.equal(result.attempts?.length, 4);
  assert.equal(result.attempts?.[3].selectedOptionText, subset[3].options[wrongIdx]);
  assert.equal(result.attempts?.[3].feedbackText, subset[3].optionFeedback[wrongIdx]);
});

test('calculateStudyStreak counts consecutive days ending today or yesterday', () => {
  const log = {
    '2026-11-24': 5,
    '2026-11-25': 8,
    '2026-11-26': 10,
    '2026-11-27': 4,
  };
  assert.equal(calculateStudyStreak(log, '2026-11-27'), 4);

  const logPausedToday = {
    '2026-11-25': 6,
    '2026-11-26': 9,
  };
  assert.equal(calculateStudyStreak(logPausedToday, '2026-11-27'), 2);
});

test('parseChemicalTokens converts chemical subscripts, superscripts, and arrows cleanly', () => {
  const tokens = parseChemicalTokens('Cr_2O_7^{2-} -> 2Cr^{3+}');
  assert.deepEqual(
    tokens.map((t) => `${t.type}:${t.value}`),
    ['text:Cr', 'sub:2', 'text:O', 'sub:7', 'sup:2-', 'text: → 2Cr', 'sup:3+']
  );
});

test('dataset integrity: 118 unique elements and 100 valid quiz questions with option feedback', () => {
  assert.equal(ELEMENTS.length, 118);
  const nums = new Set(ELEMENTS.map((e) => e.atomicNumber));
  assert.equal(nums.size, 118);

  assert.equal(QUIZ_QUESTIONS.length, 100);
  const qIds = new Set(QUIZ_QUESTIONS.map((q) => q.id));
  assert.equal(qIds.size, QUIZ_QUESTIONS.length);
  for (const q of QUIZ_QUESTIONS) {
    assert.equal(q.options.length, 4);
    assert.equal(q.optionFeedback.length, 4);
    assert.ok(q.optionFeedback.every((f) => f.trim().length > 10));
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
  }
});
