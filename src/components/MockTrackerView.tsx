import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Flag,
  Pause,
  Play,
  Plus,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { SQA_UNITS, SQA_UNIT_ORDER } from '../data/curriculum';
import { QUIZ_QUESTIONS } from '../data/questions';
import { MockExamRecord, QuizQuestion, SqaUnitId, StudentProgress } from '../types/chemistry';
import {
  calculateSqaGrade,
  getGradeBoundaryDescription,
  scoreAssessment,
  selectQuizQuestions,
} from '../utils/chemistryLogic';
import { getTodayIso } from '../utils/storage';
import { ChemText } from './ChemText';

interface MockTrackerViewProps {
  progress: StudentProgress;
  autoLaunchTrigger?: number;
  onSaveMock: (mock: MockExamRecord) => void;
  onDeleteMock: (mockId: string) => void;
  onOpenDataBooklet: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MockTrackerView: React.FC<MockTrackerViewProps> = ({
  progress,
  autoLaunchTrigger = 0,
  onSaveMock,
  onDeleteMock,
  onOpenDataBooklet,
}) => {
  // Mode: 'dashboard' | 'running'
  const [mode, setMode] = useState<'dashboard' | 'running'>('dashboard');

  // Active Mock Runner State
  const [mockTitle, setMockTitle] = useState('Paper 1 Practice Mock');
  const [mockQuestions, setMockQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(1200);
  const [remainingSeconds, setRemainingSeconds] = useState(1200);
  const [paused, setPaused] = useState(false);

  // Modals: Log Past Paper, Review Mock
  const [showLogModal, setShowLogModal] = useState(false);
  const [reviewMock, setReviewMock] = useState<MockExamRecord | null>(null);

  // Manual past paper form state
  const [manualTitle, setManualTitle] = useState('');
  const [manualEarned, setManualEarned] = useState('');
  const [manualTotal, setManualTotal] = useState('25');
  const [manualDate, setManualDate] = useState(getTodayIso());
  const [manualError, setManualError] = useState('');

  const launchInteractiveMock = (
    title: string,
    unit: SqaUnitId | 'all',
    count: number,
    minutes: number
  ) => {
    const qs = selectQuizQuestions(
      QUIZ_QUESTIONS,
      unit,
      count
    );
    setMockTitle(title);
    setMockQuestions(qs);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    const secs = minutes * 60;
    setTotalSeconds(secs);
    setRemainingSeconds(secs);
    setPaused(false);
    setMode('running');
  };

  useEffect(() => {
    if (autoLaunchTrigger > 0) {
      launchInteractiveMock('Paper 1 Quick Mock (15 Qs)', 'all', 15, 20);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLaunchTrigger]);

  // Timer tick when mock is running
  useEffect(() => {
    if (mode !== 'running' || paused) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, paused]);

  const submitCurrentMock = () => {
    const elapsed = Math.max(1, totalSeconds - remainingSeconds);
    const record = scoreAssessment(
      mockQuestions,
      answers,
      mockTitle,
      elapsed,
      getTodayIso()
    );
    onSaveMock(record);
    setMode('dashboard');
    setReviewMock(record);
  };

  // Auto-submit if countdown reaches 0
  useEffect(() => {
    if (mode === 'running' && remainingSeconds === 0 && mockQuestions.length > 0) {
      submitCurrentMock();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingSeconds, mode]);

  const handleSaveManualMock = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = manualTitle.trim();
    const earned = Number(manualEarned);
    const total = Number(manualTotal);

    if (!trimmed) {
      setManualError('Please enter a paper name (e.g. 2024 SQA Paper 1).');
      return;
    }
    if (!Number.isFinite(total) || total <= 0) {
      setManualError('Total marks must be greater than 0.');
      return;
    }
    if (!Number.isFinite(earned) || earned < 0 || earned > total) {
      setManualError(`Earned marks must be between 0 and ${total}.`);
      return;
    }

    const percentage = Math.round((earned / total) * 100);
    const newRecord: MockExamRecord = {
      id: `manual-${Date.now()}`,
      title: trimmed,
      dateIso: manualDate || getTodayIso(),
      mode: 'manual',
      totalMarks: total,
      earnedMarks: earned,
      percentage,
      grade: calculateSqaGrade(percentage),
      durationSeconds: 0,
      unitBreakdown: {
        unit1: { earned: 0, total: 0 },
        unit2: { earned: 0, total: 0 },
        unit3: { earned: 0, total: 0 },
        researching: { earned: 0, total: 0 },
      },
    };
    onSaveMock(newRecord);
    setManualTitle('');
    setManualEarned('');
    setManualError('');
    setShowLogModal(false);
  };

  // ===================== ACTIVE MOCK RUNNER VIEW =====================
  if (mode === 'running' && mockQuestions.length > 0) {
    const q = mockQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="space-y-6">
        <div className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-sky-300">Timed Mock Exam</div>
            <h1 className="font-display text-lg font-bold text-slate-50">{mockTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0A1120] border border-slate-600 font-mono text-sm font-semibold text-slate-50 tabular-nums">
              <Clock className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>{formatDuration(remainingSeconds)}</span>
            </div>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-100 bg-[#182542] border border-slate-600 hover:bg-[#203054] rounded-lg"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenDataBooklet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-sky-200 bg-[#182542] border border-sky-500/60 hover:bg-[#203054] rounded-lg"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Data Booklet</span>
            </button>
            <button
              type="button"
              onClick={submitCurrentMock}
              className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
            >
              Submit Mock ({answeredCount}/{mockQuestions.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Stage */}
          <section className="lg:col-span-8 bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs text-slate-400 tabular-nums">
                Question {currentIdx + 1} of {mockQuestions.length} · {SQA_UNITS[q.unit].shortName} · {q.topic}
              </span>
              <button
                type="button"
                onClick={() =>
                  setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                aria-pressed={Boolean(flagged[q.id])}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-lg border transition-colors ${
                  flagged[q.id]
                    ? 'bg-amber-950/90 border-amber-500 text-amber-200'
                    : 'bg-[#182542] border-slate-600 text-slate-200 hover:border-slate-400'
                }`}
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{flagged[q.id] ? 'Flagged' : 'Flag for review'}</span>
              </button>
            </div>

            <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-50 leading-snug">
              <ChemText text={q.prompt} />
            </h2>

            <div className="space-y-3">
              {q.options.map((opt, idx) => {
                const chosen = answers[q.id] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                    className={`w-full p-4 text-left rounded-xl border transition-colors flex items-start gap-3.5 ${
                      chosen
                        ? 'bg-sky-950/90 border-sky-400 text-slate-50 ring-1 ring-sky-400/50'
                        : 'bg-[#182542] border-slate-600 hover:border-slate-400 hover:bg-[#1E2E52] text-slate-100'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-semibold w-6 h-6 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        chosen
                          ? 'bg-sky-400 border-sky-300 text-slate-950'
                          : 'bg-[#0C1425] border-slate-600 text-slate-200'
                      }`}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="text-sm sm:text-base flex-1 leading-snug">
                      <ChemText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 text-sm font-medium text-slate-100 bg-[#1B2945] hover:bg-[#243659] border border-slate-600 rounded-lg disabled:opacity-40"
              >
                Previous
              </button>
              <div className="flex items-center gap-3">
                {currentIdx + 1 < mockQuestions.length ? (
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(mockQuestions.length - 1, i + 1))
                    }
                    className="px-5 py-2 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
                  >
                    Next Question
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submitCurrentMock}
                    className="px-5 py-2 text-sm font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                  >
                    Finish &amp; Grade Mock
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Question Navigator Grid */}
          <aside className="lg:col-span-4 bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-slate-50">
                Question Navigator
              </h2>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {answeredCount}/{mockQuestions.length} answered
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {mockQuestions.map((item, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = answers[item.id] !== undefined;
                const isFlagged = Boolean(flagged[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Jump to question ${idx + 1}`}
                    className={`h-9 rounded-lg font-mono text-xs font-semibold border transition-colors tabular-nums ${
                      isCurrent
                        ? 'ring-2 ring-white ring-offset-1 ring-offset-[#111B2E]'
                        : ''
                    } ${
                      isFlagged
                        ? 'bg-amber-950/90 border-amber-500 text-amber-200'
                        : isAnswered
                          ? 'bg-sky-400 border-sky-300 text-slate-950'
                          : 'bg-[#182542] border-slate-600 text-slate-200 hover:bg-[#203054]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-700/80 text-xs text-slate-400 space-y-1">
              <div>Blue = Answered · Amber = Flagged · Slate = Unanswered</div>
              <button
                type="button"
                onClick={() => setMode('dashboard')}
                className="text-red-400 hover:underline pt-1 inline-block"
              >
                Cancel and exit mock
              </button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // ===================== ANALYTICS & HISTORY DASHBOARD =====================
  const sortedMocks = [...progress.mockExams].sort((a, b) =>
    a.dateIso.localeCompare(b.dateIso)
  );

  // Aggregate unit breakdown across all mocks with unit data
  const unitTotals: Record<SqaUnitId, { earned: number; total: number }> = {
    unit1: { earned: 0, total: 0 },
    unit2: { earned: 0, total: 0 },
    unit3: { earned: 0, total: 0 },
    researching: { earned: 0, total: 0 },
  };
  for (const m of progress.mockExams) {
    for (const u of SQA_UNIT_ORDER) {
      unitTotals[u].earned += m.unitBreakdown?.[u]?.earned ?? 0;
      unitTotals[u].total += m.unitBreakdown?.[u]?.total ?? 0;
    }
  }

  const avgPct =
    sortedMocks.length > 0
      ? Math.round(
          sortedMocks.reduce((acc, m) => acc + m.percentage, 0) / sortedMocks.length
        )
      : 0;
  const bestMock =
    sortedMocks.length > 0
      ? [...sortedMocks].sort((a, b) => b.percentage - a.percentage)[0]
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Mock Exams &amp; Grade Progress
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Sit timed Paper 1 mocks or log your school prelims to track your SQA Higher grade trajectory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-100 bg-[#15213A] border border-slate-600 hover:bg-[#1E2E52] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Log Past Paper</span>
          </button>
          <button
            type="button"
            onClick={() => launchInteractiveMock('Paper 1 Quick Mock (15 Qs)', 'all', 15, 20)}
            className="px-4 py-2 text-xs font-semibold text-sky-200 bg-[#182542] border border-sky-500/60 hover:bg-[#203054] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Quick Mock (15 Qs · 20m)
          </button>
          <button
            type="button"
            onClick={() => launchInteractiveMock('Full Paper 1 Practice (25 Qs)', 'all', 25, 40)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Start Paper 1 Mock (25 Qs · 40m)
          </button>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] p-5">
          <div className="text-xs font-medium text-slate-400">Mocks Completed</div>
          <div className="font-display text-2xl font-bold text-slate-50 tabular-nums mt-1">
            {sortedMocks.length}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">Interactive &amp; logged papers</div>
        </div>
        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] p-5">
          <div className="text-xs font-medium text-slate-400">Average Mock Score</div>
          <div className="font-display text-2xl font-bold text-slate-50 tabular-nums mt-1">
            {sortedMocks.length > 0 ? `${avgPct}% (Grade ${calculateSqaGrade(avgPct)})` : '—'}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">Target Grade A is 70%+</div>
        </div>
        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] p-5">
          <div className="text-xs font-medium text-slate-400">Personal Best</div>
          <div className="font-display text-2xl font-bold text-slate-50 tabular-nums mt-1">
            {bestMock ? `${bestMock.percentage}% (Grade ${bestMock.grade})` : '—'}
          </div>
          <div className="text-xs text-slate-400 mt-0.5 truncate">
            {bestMock ? bestMock.title : 'Complete your first mock'}
          </div>
        </div>
      </div>

      {/* Trajectory Chart + Unit Performance Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-50">
                Mock Score Trajectory
              </h2>
              <p className="text-xs text-slate-400">
                Dashed lines show SQA Higher grade thresholds (A = 70%, B = 60%, C = 50%)
              </p>
            </div>
          </div>

          {sortedMocks.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-slate-400 border border-dashed border-slate-700 rounded-lg">
              Complete a mock exam or log a past paper to plot your score trend.
            </div>
          ) : (
            <MockTrajectorySvg mocks={sortedMocks} />
          )}
        </section>

        <section className="lg:col-span-5 bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-50">
              Unit Breakdown Across Mocks
            </h2>
            <p className="text-xs text-slate-400">
              Combined marks earned per SQA unit across your mock papers
            </p>
          </div>

          <div className="space-y-4 pt-1">
            {SQA_UNIT_ORDER.map((u) => {
              const { earned, total } = unitTotals[u];
              const pct = total > 0 ? Math.round((earned / total) * 100) : 0;
              return (
                <div key={u} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-100">
                      {SQA_UNITS[u].shortName}: {SQA_UNITS[u].title}
                    </span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {total > 0 ? `${earned}/${total} (${pct}%)` : 'No data'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 border border-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 70
                          ? 'bg-emerald-400'
                          : pct >= 50
                            ? 'bg-sky-400'
                            : 'bg-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Mock History Log Table */}
      <section className="bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-50">
            Mock Exam History
          </h2>
          <span className="text-xs text-slate-400 tabular-nums">
            {sortedMocks.length} recorded {sortedMocks.length === 1 ? 'exam' : 'exams'}
          </span>
        </div>

        {sortedMocks.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No mock exams recorded yet. Launch a Paper 1 Practice or click &ldquo;Log Past Paper&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-700 bg-[#0C1425] text-xs font-semibold text-slate-300">
                  <th className="py-3 px-4 sm:px-6">Date</th>
                  <th className="py-3 px-4">Paper</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Percentage</th>
                  <th className="py-3 px-4">SQA Grade</th>
                  <th className="py-3 px-4 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/80">
                {[...sortedMocks].reverse().map((m) => (
                  <tr key={m.id} className="hover:bg-[#182542]/80 transition-colors">
                    <td className="py-3.5 px-4 sm:px-6 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      {m.dateIso}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-50">
                      {m.title}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-200 tabular-nums whitespace-nowrap">
                      {m.earnedMarks}/{m.totalMarks}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-50 tabular-nums">
                      {m.percentage}%
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          m.grade === 'A'
                            ? 'text-emerald-400'
                            : m.grade === 'B'
                              ? 'text-sky-300'
                              : m.grade === 'C'
                                ? 'text-amber-300'
                                : 'text-red-400'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Grade {m.grade}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap space-x-3">
                      {m.attempts && m.attempts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setReviewMock(m)}
                          className="text-xs font-semibold text-sky-300 hover:underline"
                        >
                          Review
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteMock(m.id)}
                        aria-label={`Delete ${m.title}`}
                        className="text-slate-400 hover:text-red-400 inline-flex items-center align-middle"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Manual Past Paper Modal */}
      {showLogModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-mock-title"
        >
          <div className="bg-[#111B2E] border border-slate-600 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-700 bg-[#0D1525] flex items-center justify-between">
              <h2 id="log-mock-title" className="font-display text-base font-semibold text-slate-50">
                Log Past Paper or Prelim Score
              </h2>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                aria-label="Close modal"
                className="p-1 text-slate-400 hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveManualMock} className="p-6 space-y-4">
              {manualError && (
                <div className="p-3 rounded-lg bg-red-950/70 border border-red-700 text-xs text-red-200">
                  {manualError}
                </div>
              )}
              <div>
                <label htmlFor="manual-title" className="block text-xs font-semibold text-slate-200 mb-1">
                  Paper Name
                </label>
                <input
                  id="manual-title"
                  type="text"
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="e.g. 2024 SQA Paper 1"
                  className="w-full px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 bg-[#0A1120] border border-slate-600 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="manual-earned" className="block text-xs font-semibold text-slate-200 mb-1">
                    Marks Earned
                  </label>
                  <input
                    id="manual-earned"
                    type="number"
                    min={0}
                    value={manualEarned}
                    onChange={(e) => setManualEarned(e.target.value)}
                    placeholder="19"
                    className="w-full px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 bg-[#0A1120] border border-slate-600 rounded-lg font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  />
                </div>
                <div>
                  <label htmlFor="manual-total" className="block text-xs font-semibold text-slate-200 mb-1">
                    Total Marks
                  </label>
                  <input
                    id="manual-total"
                    type="number"
                    min={1}
                    value={manualTotal}
                    onChange={(e) => setManualTotal(e.target.value)}
                    className="w-full px-3 py-2 text-sm text-slate-100 bg-[#0A1120] border border-slate-600 rounded-lg font-mono focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="manual-date" className="block text-xs font-semibold text-slate-200 mb-1">
                  Date Sat
                </label>
                <input
                  id="manual-date"
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-100 bg-[#0A1120] border border-slate-600 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-200 bg-[#182542] hover:bg-[#223256] border border-slate-600 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
                >
                  Save Score
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Mock Answers Modal */}
      {reviewMock && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-mock-title"
        >
          <div className="bg-[#111B2E] border border-slate-600 rounded-xl shadow-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-700 bg-[#0D1525] flex items-center justify-between gap-4">
              <div>
                <h2 id="review-mock-title" className="font-display text-lg font-bold text-slate-50">
                  {reviewMock.title} · {reviewMock.earnedMarks}/{reviewMock.totalMarks} ({reviewMock.percentage}%)
                </h2>
                <div className="text-xs text-slate-400">
                  Grade {reviewMock.grade} · {getGradeBoundaryDescription(reviewMock.grade)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewMock(null)}
                aria-label="Close review"
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto divide-y divide-slate-700/80">
              {reviewMock.attempts?.map((att, idx) => {
                const question = QUIZ_QUESTIONS.find((q) => q.id === att.questionId);
                if (!question) return null;
                return (
                  <div key={att.questionId} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Q{idx + 1} · {SQA_UNITS[att.unit].shortName} · {att.topic}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          att.isCorrect ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {att.isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Correct</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>{att.selectedIndex === -1 ? 'Unanswered' : 'Incorrect'}</span>
                          </>
                        )}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-slate-100">
                      <ChemText text={question.prompt} />
                    </div>
                    {!att.isCorrect && (
                      <div className="space-y-1.5 pt-0.5">
                        {att.selectedIndex >= 0 && (
                          <div className="text-xs text-red-300">
                            Your choice: <ChemText text={att.selectedOptionText ?? question.options[att.selectedIndex]} />
                          </div>
                        )}
                        {att.feedbackText && (
                          <div className="text-xs text-red-200 bg-red-950/60 border border-red-700/70 rounded-lg px-3 py-2">
                            <span className="font-semibold text-red-100">Why that&apos;s incorrect: </span>
                            {att.feedbackText}
                          </div>
                        )}
                      </div>
                    )}
                    <div className="text-xs font-medium text-emerald-300">
                      Answer: <ChemText text={att.correctOptionText ?? question.options[question.correctIndex]} />
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{question.explanation}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MockTrajectorySvg: React.FC<{ mocks: MockExamRecord[] }> = ({ mocks }) => {
  const width = 620;
  const height = 220;
  const padLeft = 40;
  const padRight = 24;
  const padTop = 18;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const yForPct = (pct: number) => padTop + innerH - (pct / 100) * innerH;

  const points = mocks.map((m, i) => {
    const x =
      mocks.length === 1
        ? padLeft + innerW / 2
        : padLeft + (i / (mocks.length - 1)) * innerW;
    const y = yForPct(m.percentage);
    return { x, y, mock: m };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-56 bg-[#0A1120] border border-slate-700/80 rounded-lg"
      role="img"
      aria-label="Mock exam percentage trajectory chart"
    >
      {/* Grade boundary lines */}
      {[
        { pct: 70, label: 'A (70%)', color: '#34d399' },
        { pct: 60, label: 'B (60%)', color: '#38bdf8' },
        { pct: 50, label: 'C (50%)', color: '#fbbf24' },
      ].map((b) => (
        <g key={b.label}>
          <line
            x1={padLeft}
            y1={yForPct(b.pct)}
            x2={width - padRight}
            y2={yForPct(b.pct)}
            stroke={b.color}
            strokeDasharray="4 4"
            strokeOpacity="0.55"
          />
          <text
            x={padLeft - 6}
            y={yForPct(b.pct) + 3}
            textAnchor="end"
            fontSize="9"
            fill="#94a3b8"
          >
            {b.pct}%
          </text>
        </g>
      ))}

      {/* X & Y Axes */}
      <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + innerH} stroke="#475569" />
      <line
        x1={padLeft}
        y1={padTop + innerH}
        x2={width - padRight}
        y2={padTop + innerH}
        stroke="#475569"
      />

      {points.length > 1 && (
        <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={polyline} />
      )}

      {points.map((pt) => (
        <g key={pt.mock.id}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r="5"
            fill="#38bdf8"
            stroke="#0b1222"
            strokeWidth="2"
          />
          <text
            x={pt.x}
            y={pt.y - 10}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="#f8fafc"
          >
            {pt.mock.percentage}%
          </text>
          <text
            x={pt.x}
            y={height - 10}
            textAnchor="middle"
            fontSize="9.5"
            fill="#94a3b8"
          >
            {pt.mock.dateIso.slice(5)}
          </text>
        </g>
      ))}
    </svg>
  );
};
