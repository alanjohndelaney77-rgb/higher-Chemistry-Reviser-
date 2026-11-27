import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SQA_UNITS, SQA_UNIT_ORDER } from '../data/curriculum';
import { QUIZ_QUESTIONS } from '../data/questions';
import { QuestionAttempt, QuizQuestion, SqaUnitId, StudentProgress } from '../types/chemistry';
import { calculateSqaGrade, selectQuizQuestions } from '../utils/chemistryLogic';
import { ChemText } from './ChemText';

interface QuizViewProps {
  progress: StudentProgress;
  initialUnit?: SqaUnitId | 'all';
  initialCount?: number;
  autoStartTrigger?: number;
  onCompleteQuiz: (attempts: QuestionAttempt[], unitLabel: string) => void;
  onOpenDataBooklet: () => void;
  onBackToOverview: () => void;
}

type QuizPhase = 'setup' | 'active' | 'summary';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const QuizView: React.FC<QuizViewProps> = ({
  progress,
  initialUnit = 'all',
  initialCount = 5,
  autoStartTrigger = 0,
  onCompleteQuiz,
  onOpenDataBooklet,
  onBackToOverview,
}) => {
  const [unitFilter, setUnitFilter] = useState<SqaUnitId | 'all'>(initialUnit);
  const [questionCount, setQuestionCount] = useState<number>(initialCount);
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const startNewQuiz = (targetUnit: SqaUnitId | 'all', count: number) => {
    const picked = selectQuizQuestions(
      QUIZ_QUESTIONS,
      targetUnit,
      count,
      progress.questionStats
    );
    setQuestions(picked);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAttempts([]);
    setPhase('active');
  };

  // Trigger auto-start when navigated directly from an Overview quick-start button
  useEffect(() => {
    if (autoStartTrigger > 0) {
      setUnitFilter(initialUnit);
      setQuestionCount(initialCount);
      startNewQuiz(initialUnit, initialCount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartTrigger]);

  const currentQuestion = questions[currentIndex];
  const hasAnsweredCurrent = selectedOption !== null;

  const handleSelectOption = (idx: number) => {
    if (hasAnsweredCurrent || !currentQuestion) return;
    setSelectedOption(idx);
    const attempt: QuestionAttempt = {
      questionId: currentQuestion.id,
      unit: currentQuestion.unit,
      topic: currentQuestion.topic,
      selectedIndex: idx,
      correctIndex: currentQuestion.correctIndex,
      isCorrect: idx === currentQuestion.correctIndex,
      selectedOptionText: currentQuestion.options[idx],
      correctOptionText: currentQuestion.options[currentQuestion.correctIndex],
      feedbackText: currentQuestion.optionFeedback[idx],
    };
    setAttempts((prev) => [...prev, attempt]);
  };

  const handleNext = () => {
    if (!hasAnsweredCurrent) return;
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      const unitLabel =
        unitFilter === 'all'
          ? 'Mixed Higher Revision'
          : `${SQA_UNITS[unitFilter].shortName} · ${SQA_UNITS[unitFilter].title}`;
      onCompleteQuiz(attempts, unitLabel);
      setPhase('summary');
    }
  };

  // Keyboard shortcuts (1-4 to pick option, Enter for next)
  useEffect(() => {
    if (phase !== 'active' || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      if (!hasAnsweredCurrent) {
        if (e.key === '1' || e.key === 'a' || e.key === 'A') handleSelectOption(0);
        if (e.key === '2' || e.key === 'b' || e.key === 'B') handleSelectOption(1);
        if (e.key === '3' || e.key === 'c' || e.key === 'C') handleSelectOption(2);
        if (e.key === '4' || e.key === 'd' || e.key === 'D') handleSelectOption(3);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, currentQuestion, hasAnsweredCurrent, currentIndex, attempts]);

  if (phase === 'setup') {
    const availableInPool =
      unitFilter === 'all'
        ? QUIZ_QUESTIONS.length
        : QUIZ_QUESTIONS.filter((q) => q.unit === unitFilter).length;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-50">
              Interactive Topic Quizzes
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Questions automatically prioritise unseen topics and areas where you previously lost marks.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDataBooklet}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-100 bg-[#15213A] border border-slate-600 hover:bg-[#1D2D4F] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
            <span>Data Booklet</span>
          </button>
        </div>

        <section className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="text-sm font-semibold text-slate-100">1. Choose SQA Unit</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <button
                type="button"
                onClick={() => setUnitFilter('all')}
                className={`p-4 text-left rounded-xl border transition-colors ${
                  unitFilter === 'all'
                    ? 'bg-sky-950/90 border-sky-400 text-slate-50 ring-1 ring-sky-400/50'
                    : 'bg-[#182542] border-slate-600/90 hover:border-slate-400 hover:bg-[#1E2E52] text-slate-200'
                }`}
              >
                <div className="text-xs font-medium text-sky-300">All Syllabus</div>
                <div className="font-display text-base font-semibold mt-0.5 text-slate-50">Mixed Revision</div>
                <div className="text-xs text-slate-400 mt-1 tabular-nums">
                  {QUIZ_QUESTIONS.length} questions available
                </div>
              </button>

              {SQA_UNIT_ORDER.map((id) => {
                const meta = SQA_UNITS[id];
                const count = QUIZ_QUESTIONS.filter((q) => q.unit === id).length;
                const active = unitFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setUnitFilter(id)}
                    className={`p-4 text-left rounded-xl border transition-colors ${
                      active
                        ? 'bg-sky-950/90 border-sky-400 text-slate-50 ring-1 ring-sky-400/50'
                        : 'bg-[#182542] border-slate-600/90 hover:border-slate-400 hover:bg-[#1E2E52] text-slate-200'
                    }`}
                  >
                    <div className="text-xs font-medium text-sky-300">{meta.shortName}</div>
                    <div className="font-display text-base font-semibold mt-0.5 text-slate-50">{meta.title}</div>
                    <div className="text-xs text-slate-400 mt-1 tabular-nums">
                      {count} questions available
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-700/80">
            <div className="text-sm font-semibold text-slate-100">2. Session Length</div>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0B1222] border border-slate-700 rounded-lg">
              {[5, 10, 15, 20].map((len) => {
                const disabled = len > availableInPool && availableInPool < len;
                const effectiveLabel =
                  len > availableInPool ? `All ${availableInPool} Qs` : `${len} Questions`;
                return (
                  <button
                    key={len}
                    type="button"
                    disabled={disabled && len !== 5}
                    onClick={() => setQuestionCount(Math.min(len, availableInPool))}
                    className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      questionCount === Math.min(len, availableInPool)
                        ? 'bg-[#1D2C4D] text-slate-50 border border-slate-600'
                        : 'text-slate-400 hover:text-slate-100'
                    } disabled:opacity-40`}
                  >
                    {effectiveLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between gap-4">
            <div className="text-xs text-slate-400">
              Instant worked explanations &amp; Data Booklet hints after every answer
            </div>
            <button
              type="button"
              onClick={() => startNewQuiz(unitFilter, Math.min(questionCount, availableInPool))}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Start Quiz</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (phase === 'summary') {
    const earned = attempts.filter((a) => a.isCorrect).length;
    const total = attempts.length;
    const percentage = total > 0 ? Math.round((earned / total) * 100) : 0;
    const grade = calculateSqaGrade(percentage);

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <section className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-sky-300">Quiz Complete</div>
              <h1 className="font-display text-2xl font-bold text-slate-50 mt-1">
                You scored {earned} out of {total} ({percentage}%)
              </h1>
              <p className="text-sm text-slate-300 mt-1">
                Equivalent SQA Performance: <span className="font-semibold text-slate-50">Grade {grade}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => startNewQuiz(unitFilter, questionCount)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Practise Again</span>
              </button>
              <button
                type="button"
                onClick={onBackToOverview}
                className="px-4 py-2 text-sm font-medium text-slate-100 bg-[#1B2945] hover:bg-[#243659] border border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Back to Overview
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-700/90 border border-slate-600 rounded-xl overflow-hidden">
            {questions.map((q, idx) => {
              const att = attempts[idx];
              const isRight = att?.isCorrect ?? false;
              return (
                <div key={q.id} className="p-4 sm:p-5 bg-[#162138] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-400">
                      Question {idx + 1} · {SQA_UNITS[q.unit].shortName} · {q.topic}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isRight ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {isRight ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Incorrect</span>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-slate-100">
                    <ChemText text={q.prompt} />
                  </div>
                  {!isRight && att && (
                    <div className="space-y-1.5 pt-0.5">
                      <div className="text-xs text-red-300">
                        Your answer: <ChemText text={att.selectedOptionText ?? q.options[att.selectedIndex]} />
                      </div>
                      {att.feedbackText && (
                        <div className="text-xs text-red-200 bg-red-950/60 border border-red-700/70 rounded-lg px-3 py-2">
                          <span className="font-semibold text-red-100">Why that&apos;s incorrect: </span>
                          {att.feedbackText}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="text-xs text-emerald-300 font-medium">
                    Correct answer: <ChemText text={att?.correctOptionText ?? q.options[q.correctIndex]} />
                  </div>
                  <div className="text-xs text-slate-300 leading-relaxed pt-1">
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  // Active question screen
  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + (hasAnsweredCurrent ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="text-xs font-medium text-slate-300 hover:text-white"
        >
          ← Change topic
        </button>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xs font-medium text-slate-300 tabular-nums">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <button
            type="button"
            onClick={onOpenDataBooklet}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Data Booklet</span>
          </button>
        </div>
      </div>

      {/* Thin progress track */}
      <div className="w-full h-1.5 bg-slate-800 border border-slate-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-sky-400 transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <section className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 sm:p-8 space-y-6">
        <div className="text-xs text-slate-400">
          {SQA_UNITS[currentQuestion.unit].shortName} · {currentQuestion.topic} · {currentQuestion.difficulty}
        </div>

        <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-50 leading-snug">
          <ChemText text={currentQuestion.prompt} />
        </h2>

        <div className="space-y-3" role="radiogroup" aria-label="Answer options">
          {currentQuestion.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrectOpt = idx === currentQuestion.correctIndex;

            let optionClasses =
              'bg-[#182542] border-slate-600 hover:border-sky-400 hover:bg-[#1E2E52] text-slate-100';
            if (hasAnsweredCurrent) {
              if (isCorrectOpt) {
                optionClasses = 'bg-emerald-950/75 border-emerald-500 text-emerald-50';
              } else if (isSelected && !isCorrectOpt) {
                optionClasses = 'bg-red-950/75 border-red-500 text-red-50';
              } else {
                optionClasses = 'bg-[#0E1629]/80 border-slate-700/80 text-slate-400';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={hasAnsweredCurrent}
                onClick={() => handleSelectOption(idx)}
                className={`w-full p-4 text-left rounded-xl border transition-colors flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${optionClasses}`}
              >
                <span className="font-mono text-xs font-semibold w-6 h-6 rounded-md bg-[#0C1425] border border-slate-600 flex items-center justify-center shrink-0 mt-0.5 text-slate-200">
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="text-sm sm:text-base flex-1 leading-snug">
                  <ChemText text={opt} />
                </span>
                {hasAnsweredCurrent && isCorrectOpt && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Correct</span>
                  </span>
                )}
                {hasAnsweredCurrent && isSelected && !isCorrectOpt && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-300 shrink-0">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Your choice</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {hasAnsweredCurrent && (
          <div className="pt-4 border-t border-slate-700/80 space-y-4">
            <div
              className={`p-4 rounded-xl border ${
                selectedOption === currentQuestion.correctIndex
                  ? 'bg-emerald-950/55 border-emerald-600/80'
                  : 'bg-red-950/55 border-red-600/80'
              } space-y-2.5`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-50">
                {selectedOption === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                    <span>Correct</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-400" aria-hidden="true" />
                    <span>Not quite — here&apos;s why your choice wasn&apos;t right</span>
                  </>
                )}
              </div>
              {selectedOption !== null && selectedOption !== currentQuestion.correctIndex && (
                <p className="text-sm font-medium text-red-200 leading-relaxed">
                  {currentQuestion.optionFeedback[selectedOption]}
                </p>
              )}
              <p className="text-sm text-slate-200 leading-relaxed">
                {currentQuestion.explanation}
              </p>
              <div className="text-xs font-medium text-sky-300 pt-1">
                Data Booklet Hint: {currentQuestion.dataBookletHint}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400 hidden sm:inline">
                Tip: Press Enter for next question
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>
                  {currentIndex + 1 < questions.length ? 'Next Question' : 'Finish Quiz'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
