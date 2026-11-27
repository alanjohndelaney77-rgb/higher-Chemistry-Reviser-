import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Grid3X3,
  Target,
  TrendingUp,
} from 'lucide-react';
import { SQA_UNITS, SQA_UNIT_ORDER } from '../data/curriculum';
import { QUIZ_QUESTIONS } from '../data/questions';
import { AppView, SqaUnitId, StudentProgress } from '../types/chemistry';
import {
  calculateStudyStreak,
  calculateUnitMastery,
  getGradeBoundaryDescription,
} from '../utils/chemistryLogic';
import { getTodayIso } from '../utils/storage';

interface OverviewViewProps {
  progress: StudentProgress;
  onStartQuiz: (unit: SqaUnitId | 'all', count: number) => void;
  onNavigate: (view: AppView) => void;
  onOpenDataBooklet: () => void;
  onUpdateDailyGoal: (goal: number) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  progress,
  onStartQuiz,
  onNavigate,
  onOpenDataBooklet,
  onUpdateDailyGoal,
}) => {
  const todayIso = getTodayIso();
  const todayCount = progress.dailyLog[todayIso] ?? 0;
  const dailyPct = Math.min(100, Math.round((todayCount / progress.dailyGoal) * 100));
  const streak = calculateStudyStreak(progress.dailyLog, todayIso);
  const unitMastery = calculateUnitMastery(progress, QUIZ_QUESTIONS);

  // Overall accuracy across all attempted questions
  let totalAttempts = 0;
  let totalCorrect = 0;
  for (const stat of Object.values(progress.questionStats)) {
    totalAttempts += stat.attempts;
    totalCorrect += stat.correct;
  }
  const overallAccuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  // Latest mock exam
  const sortedMocks = [...progress.mockExams].sort((a, b) =>
    a.dateIso.localeCompare(b.dateIso)
  );
  const latestMock = sortedMocks.length > 0 ? sortedMocks[sortedMocks.length - 1] : null;

  // Weakest unit recommendation (lowest mastery among the 4 SQA units)
  const weakestUnitId = [...SQA_UNIT_ORDER].sort(
    (a, b) => unitMastery[a].masteryPercent - unitMastery[b].masteryPercent
  )[0];
  const weakestUnit = SQA_UNITS[weakestUnitId];

  return (
    <div className="space-y-8">
      {/* Primary Daily Focus Hero Section */}
      <section className="relative overflow-hidden bg-[#111B2E]/95 border border-slate-600/90 rounded-xl shadow-[0_16px_38px_-12px_rgba(0,0,0,0.8)] p-6 sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <img
            src="/src/assets/images/chemistry_hero_flasks_1795788746282.jpg"
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C1426]/95 via-[#101A30]/88 to-[#121D35]/78" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-medium text-sky-300">
              SQA Higher Chemistry · Daily Revision Session
            </div>
            <h1 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-slate-50 leading-tight text-balance">
              Build steady exam confidence in 10 minutes a day
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Work through quick SQA-style questions, check trends in the interactive Data Booklet periodic table, and track your Grade A trajectory across timed mocks.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartQuiz('all', 5)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:ring-sky-400"
              >
                <span>Start Daily 5 Sprint</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('periodic-table')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-100 bg-[#1B2945] hover:bg-[#233457] border border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Grid3X3 className="w-4 h-4 text-sky-300" aria-hidden="true" />
                <span>Open Periodic Table</span>
              </button>
              <button
                type="button"
                onClick={onOpenDataBooklet}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 hover:text-white hover:bg-[#1B2945] border border-transparent hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <BookOpen className="w-4 h-4 text-slate-300" aria-hidden="true" />
                <span>Data Booklet Formulas</span>
              </button>
            </div>
          </div>

          {/* Right Daily Target Panel separated by hairline divider instead of nested card */}
          <div className="lg:col-span-5 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-600/80 lg:pl-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-50">
                  Today&apos;s Question Goal
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {todayCount >= progress.dailyGoal
                    ? 'Daily target complete — great consistency'
                    : `${progress.dailyGoal - todayCount} more questions to hit today’s goal`}
                </p>
              </div>
              <div className="font-mono text-xl font-semibold text-sky-300 tabular-nums">
                {todayCount}/{progress.dailyGoal}
              </div>
            </div>

            <div
              className="w-full h-2.5 bg-slate-900/90 border border-slate-700 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={todayCount}
              aria-valuemin={0}
              aria-valuemax={progress.dailyGoal}
              aria-label="Daily question target progress"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  todayCount >= progress.dailyGoal ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
                style={{ width: `${dailyPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label htmlFor="daily-goal-select" className="text-xs font-medium text-slate-300">
                Daily target
              </label>
              <select
                id="daily-goal-select"
                value={progress.dailyGoal}
                onChange={(e) => onUpdateDailyGoal(Number(e.target.value))}
                className="text-xs font-medium text-slate-100 bg-[#0D1526] border border-slate-600 rounded-md px-2.5 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <option value={5}>5 questions / day</option>
                <option value={10}>10 questions / day</option>
                <option value={15}>15 questions / day</option>
                <option value={20}>20 questions / day</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Key Metric Strip */}
      <section aria-label="Study metrics summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl p-5 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Study Streak</span>
            <Flame className="w-4 h-4 text-amber-400" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-50 tabular-nums">
            {streak} {streak === 1 ? 'day' : 'days'}
          </div>
          <div className="text-xs text-slate-400">
            {todayCount > 0 ? 'Logged today' : 'Answer 1 quiz to extend today'}
          </div>
        </div>

        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl p-5 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Quiz Accuracy</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-50 tabular-nums">
            {overallAccuracy}%
          </div>
          <div className="text-xs text-slate-400 tabular-nums">
            {totalCorrect} correct of {totalAttempts} attempts
          </div>
        </div>

        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl p-5 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Latest Mock Grade</span>
            <TrendingUp className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-bold text-slate-50 tabular-nums">
            {latestMock ? `Grade ${latestMock.grade} (${latestMock.percentage}%)` : 'No mocks yet'}
          </div>
          <div className="text-xs text-slate-400">
            {latestMock ? getGradeBoundaryDescription(latestMock.grade) : 'Take a timed mock paper'}
          </div>
        </div>

        <div className="bg-[#15213A]/95 border border-slate-600/90 rounded-xl p-5 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.75)] space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>Next Focus Area</span>
            <Target className="w-4 h-4 text-sky-400" aria-hidden="true" />
          </div>
          <div className="font-display text-lg font-semibold text-slate-50 truncate">
            {weakestUnit.shortName}: {weakestUnit.title}
          </div>
          <div>
            <button
              type="button"
              onClick={() => onStartQuiz(weakestUnitId, 5)}
              className="text-xs font-semibold text-sky-300 hover:text-sky-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
            >
              Practise 5 questions →
            </button>
          </div>
        </div>
      </section>

      {/* Unit Mastery Grid + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-[#121C33]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-50">
                SQA Higher Unit Mastery
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Calculated from your topic quiz accuracy and syllabus question coverage
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quizzes')}
              className="text-xs font-semibold text-sky-300 hover:text-sky-200 hover:underline"
            >
              Browse all quizzes
            </button>
          </div>

          <div className="divide-y divide-slate-700/80">
            {SQA_UNIT_ORDER.map((unitId) => {
              const meta = SQA_UNITS[unitId];
              const stat = unitMastery[unitId];
              return (
                <div
                  key={unitId}
                  className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-sky-300">{meta.shortName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {stat.attemptedCount}/{stat.totalQuestionsInBank} questions seen
                      </span>
                      {stat.attemptedCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{stat.accuracyPercent}% accuracy</span>
                        </>
                      )}
                    </div>
                    <div className="font-display text-base font-semibold text-slate-50">
                      {meta.title}
                    </div>
                    <div className="text-xs text-slate-300">{meta.subtitle}</div>
                    <div className="pt-1.5 flex items-center gap-3">
                      <div className="flex-1 max-w-sm h-2 bg-slate-900 border border-slate-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            stat.masteryPercent >= 70
                              ? 'bg-emerald-400'
                              : stat.masteryPercent >= 40
                                ? 'bg-sky-400'
                                : 'bg-amber-400'
                          }`}
                          style={{ width: `${stat.masteryPercent}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold text-slate-200 tabular-nums w-10">
                        {stat.masteryPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onStartQuiz(unitId, 5)}
                      className="px-4 py-2 text-xs font-semibold text-slate-100 bg-[#1B2945] hover:bg-[#243659] border border-slate-600 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                    >
                      Practise {meta.shortName}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Quizzes & Quick Mock Links */}
        <section className="lg:col-span-4 bg-[#121C33]/95 border border-slate-600/90 rounded-xl shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-50">
                Recent Sessions
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('mocks')}
                className="text-xs font-semibold text-sky-300 hover:text-sky-200 hover:underline"
              >
                Mock Tracker
              </button>
            </div>

            {progress.recentQuizScores.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-400 border border-dashed border-slate-700 rounded-lg">
                No completed quizzes yet. Start a 5-question sprint to track your daily progress.
              </div>
            ) : (
              <div className="divide-y divide-slate-700/80">
                {progress.recentQuizScores.slice(0, 5).map((item) => (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-100 truncate">
                        {item.unitLabel}
                      </div>
                      <div className="text-xs text-slate-400 tabular-nums">{item.dateIso}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-semibold text-slate-50 tabular-nums">
                        {item.earned}/{item.total}
                      </div>
                      <div
                        className={`text-xs font-medium tabular-nums ${
                          item.percentage >= 70
                            ? 'text-emerald-400'
                            : item.percentage >= 50
                              ? 'text-sky-300'
                              : 'text-amber-400'
                        }`}
                      >
                        {item.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-700/80 space-y-2">
            <div className="text-xs font-medium text-slate-400">
              Ready to test exam stamina?
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mocks')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-sky-200 bg-[#1B2945] hover:bg-[#233559] border border-sky-500/60 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              View Mock Exam Progress &amp; Launch Paper
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
