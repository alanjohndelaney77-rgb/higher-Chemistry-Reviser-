import { useState } from 'react';
import { DataBookletModal } from './components/DataBookletModal';
import { Header } from './components/Header';
import { MockTrackerView } from './components/MockTrackerView';
import { OverviewView } from './components/OverviewView';
import { PeriodicTableView } from './components/PeriodicTableView';
import { QuizView } from './components/QuizView';
import { AppView, MockExamRecord, QuestionAttempt, SqaUnitId, StudentProgress } from './types/chemistry';
import {
  deleteMockExam,
  loadProgress,
  recordMockExam,
  recordQuizAttempts,
  resetProgressToClean,
  updateDailyGoal,
} from './utils/storage';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [progress, setProgress] = useState<StudentProgress>(() => loadProgress());
  const [showDataBooklet, setShowDataBooklet] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Quiz launch parameters
  const [quizUnit, setQuizUnit] = useState<SqaUnitId | 'all'>('all');
  const [quizCount, setQuizCount] = useState<number>(5);
  const [quizAutoStartTrigger, setQuizAutoStartTrigger] = useState<number>(0);

  // Mock launch trigger from Header CTA
  const [mockLaunchTrigger, setMockLaunchTrigger] = useState<number>(0);

  const handleStartQuiz = (unit: SqaUnitId | 'all', count: number) => {
    setQuizUnit(unit);
    setQuizCount(count);
    setQuizAutoStartTrigger((c) => c + 1);
    setActiveView('quizzes');
  };

  const handleStartQuickMock = () => {
    setMockLaunchTrigger((c) => c + 1);
    setActiveView('mocks');
  };

  const handleCompleteQuiz = (attempts: QuestionAttempt[], unitLabel: string) => {
    setProgress((prev) => recordQuizAttempts(prev, attempts, unitLabel));
  };

  const handleSaveMock = (mock: MockExamRecord) => {
    setProgress((prev) => recordMockExam(prev, mock));
  };

  const handleDeleteMock = (mockId: string) => {
    setProgress((prev) => deleteMockExam(prev, mockId));
  };

  const handleUpdateDailyGoal = (goal: number) => {
    setProgress((prev) => updateDailyGoal(prev, goal));
  };

  const handleResetProgress = () => {
    setProgress(resetProgressToClean());
    setConfirmReset(false);
  };

  const activeBgImage =
    activeView === 'quizzes' || activeView === 'periodic-table'
      ? '/src/assets/images/molecular_lattice_dark_1795788744764.jpg'
      : '/src/assets/images/chemistry_lab_backdrop_1795788744123.jpg';

  const activeBgAlt =
    activeView === 'quizzes' || activeView === 'periodic-table'
      ? 'Dark hexagonal covalent molecular lattice backdrop'
      : 'Dark chemistry laboratory glassware and titration bench backdrop';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#060A13] text-slate-100">
      {/* Atmospheric Dark Chemistry Background Layer with CSS gradient fallback */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[radial-gradient(ellipse_at_top,#162440_0%,#060A13_68%)]"
      >
        <img
          src={activeBgImage}
          alt={activeBgAlt}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-45 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060A13]/70 via-[#060A13]/55 to-[#060A13]/85" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        <Header
          activeView={activeView}
          onNavigate={setActiveView}
          onStartQuickMock={handleStartQuickMock}
        />

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeView === 'overview' && (
            <OverviewView
              progress={progress}
              onStartQuiz={handleStartQuiz}
              onNavigate={setActiveView}
              onOpenDataBooklet={() => setShowDataBooklet(true)}
              onUpdateDailyGoal={handleUpdateDailyGoal}
            />
          )}

          {activeView === 'quizzes' && (
            <QuizView
              progress={progress}
              initialUnit={quizUnit}
              initialCount={quizCount}
              autoStartTrigger={quizAutoStartTrigger}
              onCompleteQuiz={handleCompleteQuiz}
              onOpenDataBooklet={() => setShowDataBooklet(true)}
              onBackToOverview={() => setActiveView('overview')}
            />
          )}

          {activeView === 'periodic-table' && <PeriodicTableView />}

          {activeView === 'mocks' && (
            <MockTrackerView
              progress={progress}
              autoLaunchTrigger={mockLaunchTrigger}
              onSaveMock={handleSaveMock}
              onDeleteMock={handleDeleteMock}
              onOpenDataBooklet={() => setShowDataBooklet(true)}
            />
          )}
        </main>

        <footer className="border-t border-slate-800/90 bg-[#080D1A]/90 backdrop-blur-md mt-12">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <div>
              HigherChem SQA · Revision for Units 1–3 &amp; Researching Chemistry
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setShowDataBooklet(true)}
                className="hover:text-slate-100 transition-colors"
              >
                SQA Data Booklet
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="hover:text-red-400 transition-colors"
              >
                Reset Progress
              </button>
            </div>
          </div>
        </footer>
      </div>

      <DataBookletModal
        isOpen={showDataBooklet}
        onClose={() => setShowDataBooklet(false)}
      />

      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="bg-[#131E35] border border-slate-600 rounded-xl shadow-2xl w-full max-w-sm p-6 space-y-4">
            <h2 id="reset-dialog-title" className="font-display text-base font-bold text-slate-50">
              Reset all study progress?
            </h2>
            <p className="text-sm text-slate-300">
              This clears your saved quiz mastery, daily streak, and mock exam history on this device.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetProgress}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-lg"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
