import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  Loader2,
  Mic,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Square,
  XCircle,
} from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES, GUARDRAIL_SCENARIOS } from '../data/playbookReference';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { gradeSalesReply } from '../services/aiApi';
import type {
  CategoryId,
  CompletedMockTest,
  PracticeStatus,
  ReplyGradeResult,
} from '../types/playbook';
import { pickRandomObjection } from '../utils/evaluationLogic';
import { buildRoleplayDeck, calculatePracticeSummary } from '../utils/playbookLogic';
import { MockTestRunner } from './MockTestRunner';

interface RoleplayStudioViewProps {
  practiceStatus: Record<number, PracticeStatus>;
  initialQuestionNumber: number | null;
  completedMockTests: CompletedMockTest[];
  onSaveCompletedTest: (record: CompletedMockTest) => void;
  onClearTestHistory: () => void;
  onSetPracticeStatus: (questionNumber: number, status: PracticeStatus) => void;
  onSelectQuestion: (questionNumber: number) => void;
  onNavigateOverview: () => void;
}

type RoleplayMode = 'mock-tests' | 'random-question' | 'guardrails';

export function RoleplayStudioView({
  practiceStatus,
  initialQuestionNumber,
  completedMockTests,
  onSaveCompletedTest,
  onClearTestHistory,
  onSetPracticeStatus,
  onSelectQuestion,
  onNavigateOverview,
}: RoleplayStudioViewProps) {
  const [mode, setMode] = useState<RoleplayMode>(
    initialQuestionNumber !== null ? 'random-question' : 'mock-tests'
  );

  // Individual Random Question Evaluation state
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>('all');
  const [focusMode, setFocusMode] = useState<'all' | 'unmastered'>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [pinnedQuestionNumber, setPinnedQuestionNumber] = useState<number | null>(
    initialQuestionNumber
  );

  const [showHint, setShowHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [draftReply, setDraftReply] = useState('');
  const [rubricChecks, setRubricChecks] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  // 30-second optional call timer
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);

  // Guardrail quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, boolean>>({});
  const revealedRef = useRef<HTMLDivElement>(null);

  // Live voice transcription & calibrated /10 AI marking state
  const [aiGrade, setAiGrade] = useState<ReplyGradeResult | null>(null);
  const [aiGradeLoading, setAiGradeLoading] = useState(false);
  const [aiGradeError, setAiGradeError] = useState<string | null>(null);

  const voiceRecorder = useVoiceRecorder({
    context: 'rep',
    onTranscribed: (transcript) => {
      setDraftReply((prev) => (prev ? `${prev} ${transcript}` : transcript));
    },
  });

  useEffect(() => {
    if (initialQuestionNumber !== null) {
      setPinnedQuestionNumber(initialQuestionNumber);
      setMode('random-question');
      setCategoryFilter('all');
      setFocusMode('all');
      resetCardInteraction();
    }
  }, [initialQuestionNumber]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const summary = useMemo(
    () => calculatePracticeSummary(OBJECTIONS.length, practiceStatus),
    [practiceStatus]
  );

  const deck = useMemo(
    () => buildRoleplayDeck(OBJECTIONS, categoryFilter, focusMode, practiceStatus),
    [categoryFilter, focusMode, practiceStatus]
  );

  const activeObjection = useMemo(() => {
    if (pinnedQuestionNumber !== null) {
      return OBJECTIONS.find((o) => o.number === pinnedQuestionNumber) ?? null;
    }
    if (deck.length === 0) return null;
    const safeIdx = currentIndex % deck.length;
    return deck[safeIdx];
  }, [deck, currentIndex, pinnedQuestionNumber]);

  const resetCardInteraction = () => {
    setShowHint(false);
    setRevealed(false);
    setDraftReply('');
    setRubricChecks([false, false, false]);
    setTimerRunning(false);
    setTimerSeconds(30);
    setAiGrade(null);
    setAiGradeError(null);
    voiceRecorder.clearError();
  };

  const handleDrawRandomQuestion = () => {
    const pool = deck.length > 0 ? deck : OBJECTIONS;
    const picked = pickRandomObjection(pool, {
      categoryId: categoryFilter,
      excludeNumber: activeObjection?.number ?? null,
      seed: Date.now(),
    });
    if (picked) {
      setPinnedQuestionNumber(picked.number);
      resetCardInteraction();
    }
  };

  const advanceCard = () => {
    setPinnedQuestionNumber(null);
    setCurrentIndex((prev) => (deck.length > 0 ? (prev + 1) % deck.length : 0));
    resetCardInteraction();
  };

  const handleScoreDraftReply = async () => {
    if (!activeObjection) return;
    if (draftReply.trim().length < 5) {
      setAiGradeError('Speak or type your answer first before submitting for a mark out of 10.');
      return;
    }
    setAiGradeError(null);
    setAiGradeLoading(true);
    setTimerRunning(false);
    try {
      const grade = await gradeSalesReply({
        replyText: draftReply.trim(),
        objectionText: activeObjection.question,
        questionNumber: activeObjection.number,
      });
      setAiGrade(grade);
      setRevealed(true);
      if (grade.markOutOf10 >= 8) {
        onSetPracticeStatus(activeObjection.number, 'mastered');
      } else if (grade.markOutOf10 <= 5) {
        onSetPracticeStatus(activeObjection.number, 'needs-review');
      }
      window.setTimeout(() => {
        revealedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    } catch (err) {
      setAiGradeError(err instanceof Error ? err.message : 'Could not score your response.');
    } finally {
      setAiGradeLoading(false);
    }
  };

  const handleRate = (status: PracticeStatus) => {
    if (!activeObjection) return;
    onSetPracticeStatus(activeObjection.number, status);
    handleDrawRandomQuestion();
  };

  const toggleRubric = (index: 0 | 1 | 2) => {
    setRubricChecks((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  // Guardrail quiz derived values
  const currentScenario = GUARDRAIL_SCENARIOS[quizIndex];
  const currentQuizChoice = currentScenario ? quizAnswers[currentScenario.id] : undefined;
  const quizCompletedCount = Object.keys(quizAnswers).length;
  const quizCorrectCount = GUARDRAIL_SCENARIOS.filter(
    (sc) => quizAnswers[sc.id] !== undefined && quizAnswers[sc.id] === sc.isAllowed
  ).length;

  const activeCategory = activeObjection
    ? CATEGORIES.find((c) => c.id === activeObjection.categoryId)
    : null;

  return (
    <div className="max-w-[1020px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-sm text-[#5F6368] flex items-center gap-1.5">
        <button
          type="button"
          onClick={onNavigateOverview}
          className="hover:text-[#1A73E8] hover:underline"
        >
          Sales Central
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#202124] font-medium">Roleplay &amp; Sales Evaluation</span>
      </nav>

      {/* Header + 3-Mode Tab Bar on clean single-line row */}
      <div className="space-y-4 pb-5 border-b border-[#DADCE0]">
        <div className="space-y-1.5">
          <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight text-[#202124]">
            Roleplay &amp; Sales Evaluation Studio
          </h1>
          <p className="text-base text-[#5F6368] max-w-3xl leading-relaxed">
            Test what your team has learned with separate 10-question exams, full random mock
            tests, or individual random objections—every spoken or written answer is marked out of
            10 against Dental Monkey’s playbook rules.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Evaluation and roleplay modes"
          className="inline-flex max-w-full overflow-x-auto p-1 rounded-lg bg-[#F1F3F4] border border-[#DADCE0]"
        >
          {(
            [
              { id: 'mock-tests', label: '10-Question Tests' },
              { id: 'random-question', label: 'Random Question' },
              { id: 'guardrails', label: `Guardrail Quiz (${GUARDRAIL_SCENARIOS.length})` },
            ] as { id: RoleplayMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => setMode(tab.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                mode === tab.id
                  ? 'bg-white text-[#1A73E8] shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mastery Summary Strip */}
      <div className="p-4.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5F6368] tabular-nums">
          <span className="font-semibold text-[#202124]">
            {summary.mastered} / 50 Mastered ({summary.masteryPercent}%)
          </span>
          <span aria-hidden="true">·</span>
          <span>{summary.needsReview} Needs review</span>
          <span aria-hidden="true">·</span>
          <span>{completedMockTests.length} Tests completed</span>
        </div>
        <div className="w-full sm:w-52 h-2.5 rounded-full bg-[#DADCE0] overflow-hidden">
          <div
            className="h-full bg-[#137333] transition-all duration-200"
            style={{ width: `${summary.masteryPercent}%` }}
          />
        </div>
      </div>

      {/* MODE 1: SEPARATE 10-QUESTION TESTS & RANDOM MOCK EXAM */}
      {mode === 'mock-tests' && (
        <MockTestRunner
          completedTests={completedMockTests}
          onSaveCompletedTest={onSaveCompletedTest}
          onClearTestHistory={onClearTestHistory}
          onSetPracticeStatus={onSetPracticeStatus}
          onSelectQuestion={onSelectQuestion}
        />
      )}

      {/* MODE 2: SINGLE RANDOM QUESTION EVALUATION (/10) */}
      {mode === 'random-question' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="roleplay-category" className="sr-only">
                Select objection category to practice
              </label>
              <select
                id="roleplay-category"
                value={categoryFilter}
                onChange={(e) => {
                  const nextCat = e.target.value as CategoryId | 'all';
                  setCategoryFilter(nextCat);
                  setPinnedQuestionNumber(null);
                  setCurrentIndex(0);
                  resetCardInteraction();
                }}
                className="h-11 px-3.5 rounded-md border border-[#DADCE0] bg-white text-[15px] text-[#202124] focus:border-[#1A73E8] focus:outline-none"
              >
                <option value="all">All 6 categories (50)</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title} ({cat.count})
                  </option>
                ))}
              </select>

              <div className="inline-flex rounded-md border border-[#DADCE0] bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setFocusMode('all');
                    setPinnedQuestionNumber(null);
                    setCurrentIndex(0);
                    resetCardInteraction();
                  }}
                  className={`px-3.5 h-11 text-sm font-medium whitespace-nowrap ${
                    focusMode === 'all'
                      ? 'bg-[#E8F0FE] text-[#1A73E8]'
                      : 'text-[#5F6368] hover:bg-[#F8F9FA]'
                  }`}
                >
                  All 50
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusMode('unmastered');
                    setPinnedQuestionNumber(null);
                    setCurrentIndex(0);
                    resetCardInteraction();
                  }}
                  className={`px-3.5 h-11 text-sm font-medium border-l border-[#DADCE0] whitespace-nowrap ${
                    focusMode === 'unmastered'
                      ? 'bg-[#E8F0FE] text-[#1A73E8]'
                      : 'text-[#5F6368] hover:bg-[#F8F9FA]'
                  }`}
                >
                  Unmastered only
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (timerSeconds === 0) setTimerSeconds(30);
                  setTimerRunning((r) => !r);
                }}
                className={`h-11 px-3.5 rounded-md border text-sm font-medium inline-flex items-center gap-1.5 tabular-nums whitespace-nowrap transition-colors ${
                  timerRunning
                    ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1A73E8]'
                    : timerSeconds === 0
                    ? 'bg-[#FEF7E0] border-[#F9AB00] text-[#B06000]'
                    : 'bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F8F9FA]'
                }`}
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>
                  {timerRunning
                    ? `Pause ${timerSeconds}s`
                    : timerSeconds === 0
                    ? 'Time up · Restart 30s'
                    : `30s Timer (${timerSeconds}s)`}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDrawRandomQuestion}
                className="h-11 px-4 rounded-md border border-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] text-sm font-medium text-[#1A73E8] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                <span>New Random Question</span>
              </button>
            </div>
          </div>

          {activeObjection ? (
            <div className="border border-[#DADCE0] rounded-lg bg-white overflow-hidden">
              <div
                className={`${
                  revealed ? 'p-5 sm:p-6 space-y-4' : 'p-6 sm:p-8 space-y-5'
                } border-b border-[#DADCE0] bg-white`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5F6368]">
                  <div className="flex flex-wrap items-center gap-2 tabular-nums">
                    <span className="font-mono font-semibold text-[#1A73E8]">
                      {activeObjection.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeCategory?.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>Individual question · Marked out of 10</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(activeObjection.number)}
                    className="text-[#1A73E8] hover:underline font-medium"
                  >
                    Open full script
                  </button>
                </div>

                <blockquote
                  className={`${
                    revealed ? 'text-[21px] sm:text-[23px]' : 'text-[24px] sm:text-[28px]'
                  } leading-[1.3] font-semibold text-[#202124]`}
                >
                  “{activeObjection.question}”
                </blockquote>

                {/* Underlying Concern Hint Toggle */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    aria-expanded={showHint}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] hover:underline"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {showHint ? 'Hide underlying concern' : 'Peek underlying concern'}
                    </span>
                  </button>
                  {showHint && (
                    <div className="mt-2.5 p-4 rounded-md bg-[#F8F9FA] border border-[#DADCE0] text-[15.5px] leading-relaxed text-[#3C4043]">
                      <strong className="font-semibold text-[#202124]">
                        What they are really asking:{' '}
                      </strong>
                      {activeObjection.reallyAsking}
                    </div>
                  )}
                </div>

                {/* Practice Draft Input + Voice Transcription & /10 Grader */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="roleplay-draft-reply"
                      className="text-sm font-medium text-[#202124]"
                    >
                      Speak or type your answer to get a mark out of 10
                    </label>
                    <button
                      type="button"
                      onClick={
                        voiceRecorder.recording
                          ? voiceRecorder.stopRecording
                          : voiceRecorder.startRecording
                      }
                      disabled={voiceRecorder.transcribing}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border text-sm font-medium whitespace-nowrap transition-colors ${
                        voiceRecorder.recording
                          ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                          : 'bg-white border-[#DADCE0] text-[#202124] hover:bg-[#F8F9FA]'
                      }`}
                    >
                      {voiceRecorder.transcribing ? (
                        <>
                          <Loader2
                            className="w-4 h-4 animate-spin text-[#1A73E8]"
                            aria-hidden="true"
                          />
                          <span>Transcribing...</span>
                        </>
                      ) : voiceRecorder.recording ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                          <span className="tabular-nums">
                            Stop Recording ({voiceRecorder.elapsedSeconds}s)
                          </span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 text-[#1A73E8]" aria-hidden="true" />
                          <span>Record Spoken Answer</span>
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    id="roleplay-draft-reply"
                    rows={revealed ? 3 : 4}
                    value={draftReply}
                    onChange={(e) => setDraftReply(e.target.value)}
                    placeholder="Lead with the direct factual answer, follow all Dental Monkey guardrails, and close with one next question..."
                    className="w-full p-3.5 rounded-md border border-[#DADCE0] bg-[#F8F9FA] focus:bg-white focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20 text-base text-[#202124] placeholder:text-[#5F6368]"
                  />

                  {(aiGradeError || voiceRecorder.error) && (
                    <p role="alert" className="text-sm text-[#C5221F]">
                      {aiGradeError || voiceRecorder.error}
                    </p>
                  )}
                </div>

                {!revealed && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleScoreDraftReply}
                        disabled={aiGradeLoading || draftReply.trim().length < 5}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] disabled:bg-[#DADCE0] disabled:text-[#5F6368] text-white text-[15.5px] font-medium transition-colors whitespace-nowrap"
                      >
                        {aiGradeLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>Marking out of 10...</span>
                          </>
                        ) : (
                          <>
                            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                            <span>Submit &amp; Mark (/10)</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setRevealed(true);
                          setTimerRunning(false);
                          window.setTimeout(() => {
                            revealedRef.current?.scrollIntoView({
                              behavior: 'smooth',
                              block: 'nearest',
                            });
                          }, 40);
                        }}
                        className="px-4.5 py-3 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-[#202124] text-[15px] font-medium transition-colors whitespace-nowrap"
                      >
                        Reveal Official Answer
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleDrawRandomQuestion}
                      className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#5F6368] hover:text-[#202124]"
                    >
                      <span>Skip to random question</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {/* Revealed Evaluation Score (/10) & Official Playbook Comparison */}
              {revealed && (
                <div ref={revealedRef} className="p-5 sm:p-6 bg-[#F8F9FA] space-y-5">
                  {aiGrade && (
                    <div className="p-5 sm:p-6 rounded-lg bg-white border border-[#DADCE0] space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                            Your Evaluation Mark
                          </p>
                          <div className="flex items-baseline gap-3 tabular-nums">
                            <span
                              className={`text-4xl font-bold font-mono ${
                                aiGrade.markOutOf10 >= 8
                                  ? 'text-[#137333]'
                                  : aiGrade.markOutOf10 >= 6
                                  ? 'text-[#B06000]'
                                  : 'text-[#C5221F]'
                              }`}
                            >
                              {aiGrade.markOutOf10} / 10
                            </span>
                            <span className="text-sm text-[#5F6368]">
                              ({Math.round(aiGrade.rubricConfidence * 100)}% confidence)
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleScoreDraftReply}
                          disabled={aiGradeLoading}
                          className="px-4 py-2 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-sm font-medium text-[#202124]"
                        >
                          {aiGradeLoading ? 'Re-scoring...' : 'Re-score edited reply'}
                        </button>
                      </div>

                      <p className="text-[15.5px] text-[#202124] leading-relaxed">
                        {aiGrade.rubricLabel}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {aiGrade.gates.map((gate) => (
                          <div
                            key={gate.key}
                            className={`p-3 rounded-md border flex items-start gap-2.5 text-sm ${
                              gate.passed
                                ? 'bg-[#E6F4EA]/50 border-[#137333]/30 text-[#202124]'
                                : 'bg-[#FCE8E6]/50 border-[#C5221F]/30 text-[#202124]'
                            }`}
                          >
                            {gate.passed ? (
                              <CheckCircle2
                                className="w-4 h-4 text-[#137333] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle
                                className="w-4 h-4 text-[#C5221F] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>{gate.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-5 sm:p-6 rounded-lg bg-white border border-[#D2E3FC] space-y-2.5">
                    <p className="text-sm font-semibold text-[#174EA6]">Official Direct Answer</p>
                    <p className="text-[17.5px] leading-[1.7] text-[#202124]">
                      {activeObjection.directAnswer}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-lg bg-white border border-[#DADCE0] space-y-2">
                      <p className="text-sm font-semibold text-[#202124]">Salesperson move</p>
                      <p className="text-[16px] leading-relaxed text-[#3C4043]">
                        {activeObjection.salespersonMove}
                      </p>
                    </div>
                    <div className="p-5 rounded-lg bg-white border border-[#DADCE0] space-y-2">
                      <p className="text-sm font-semibold text-[#202124]">Next question to ask</p>
                      <p className="text-[16.5px] leading-relaxed font-medium text-[#202124]">
                        “{activeObjection.nextQuestion}”
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-lg bg-[#FEF7E0] border border-[#F9AB00]/50 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#B06000]">
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Do not promise</span>
                    </div>
                    <p className="text-[15.5px] leading-relaxed text-[#3C4043]">
                      {activeObjection.doNotPromise}
                    </p>
                  </div>

                  {!aiGrade && (
                    <div className="p-5 rounded-lg bg-white border border-[#DADCE0] space-y-3">
                      <p className="text-sm font-semibold text-[#202124]">
                        Self-check before moving on
                      </p>
                      <div className="space-y-2.5 text-[15.5px] text-[#3C4043]">
                        {(
                          [
                            'I led with the direct, factual answer instead of hiding behind a long pitch.',
                            'I avoided every “Do Not Promise” trap for this objection.',
                            'I closed with a natural Next Question that advances the conversation.',
                          ] as const
                        ).map((label, idx) => {
                          const i = idx as 0 | 1 | 2;
                          return (
                            <label
                              key={label}
                              className="flex items-start gap-2.5 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={rubricChecks[i]}
                                onChange={() => toggleRubric(i)}
                                className="mt-1.5 w-4 h-4 rounded border-[#DADCE0] accent-[#1A73E8]"
                              />
                              <span>{label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Mastery Action Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleRate('mastered')}
                        className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-md bg-[#137333] hover:bg-[#0D652D] text-white text-[15px] font-medium whitespace-nowrap transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Mark Mastered &amp; Next Random</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRate('needs-review')}
                        className="px-4.5 py-2.5 rounded-md bg-white border border-[#DADCE0] hover:bg-[#FEF7E0] hover:border-[#F9AB00] text-[15px] font-medium text-[#202124] whitespace-nowrap transition-colors"
                      >
                        Needs Review &amp; Next
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={advanceCard}
                      className="text-[15px] text-[#5F6368] hover:text-[#202124]"
                    >
                      Next in order
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-10 rounded-lg border border-[#DADCE0] bg-white text-center space-y-4">
              <ShieldCheck className="w-10 h-10 text-[#137333] mx-auto" aria-hidden="true" />
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-[#202124]">
                  All objections in this filter are mastered
                </h2>
                <p className="text-base text-[#5F6368]">
                  Switch back to “All 50” or take a Full Random Mock Test to test your retention.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFocusMode('all');
                  setCategoryFilter('all');
                  setCurrentIndex(0);
                }}
                className="px-5 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[15px] font-medium"
              >
                Practice all 50 objections
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: GUARDRAIL TRUE/FALSE QUIZ (10 SCENARIOS) */}
      {mode === 'guardrails' && (
        <div className="space-y-5">
          <div className="p-6 sm:p-8 rounded-lg border border-[#DADCE0] bg-white space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5F6368] tabular-nums">
              <span>
                Scenario {quizIndex + 1} of {GUARDRAIL_SCENARIOS.length} · Score:{' '}
                <strong className="text-[#202124]">
                  {quizCorrectCount} / {quizCompletedCount}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizIndex(0);
                }}
                className="inline-flex items-center gap-1.5 text-[#1A73E8] hover:underline font-medium"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Restart quiz</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-medium text-[#5F6368]">
                Would you say or promise this on a sales call?
              </p>
              <h2 className="text-[22px] sm:text-[26px] leading-snug font-semibold text-[#202124]">
                “{currentScenario.statement}”
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() =>
                  setQuizAnswers((prev) => ({ ...prev, [currentScenario.id]: true }))
                }
                className={`p-5 rounded-lg border text-left transition-colors ${
                  currentQuizChoice === true
                    ? currentScenario.isAllowed
                      ? 'bg-[#E6F4EA] border-[#137333] text-[#137333]'
                      : 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                    : 'bg-white border-[#DADCE0] hover:border-[#1A73E8] text-[#202124]'
                }`}
              >
                <p className="text-base font-semibold">Yes — Accurate to offer</p>
                <p className="text-sm opacity-80 mt-1">
                  Supported by the Dental Monkey playbook
                </p>
              </button>

              <button
                type="button"
                onClick={() =>
                  setQuizAnswers((prev) => ({ ...prev, [currentScenario.id]: false }))
                }
                className={`p-5 rounded-lg border text-left transition-colors ${
                  currentQuizChoice === false
                    ? !currentScenario.isAllowed
                      ? 'bg-[#E6F4EA] border-[#137333] text-[#137333]'
                      : 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                    : 'bg-white border-[#DADCE0] hover:border-[#1A73E8] text-[#202124]'
                }`}
              >
                <p className="text-base font-semibold">No — Never promise this</p>
                <p className="text-sm opacity-80 mt-1">
                  Violates playbook guardrails or unconfirmed terms
                </p>
              </button>
            </div>

            {currentQuizChoice !== undefined && (
              <div
                className={`p-5 sm:p-6 rounded-lg border space-y-3 ${
                  currentQuizChoice === currentScenario.isAllowed
                    ? 'bg-[#E6F4EA]/60 border-[#137333]/40'
                    : 'bg-[#FCE8E6]/60 border-[#C5221F]/40'
                }`}
              >
                <div className="flex items-center gap-2 text-base font-semibold">
                  {currentQuizChoice === currentScenario.isAllowed ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-[#137333]" aria-hidden="true" />
                      <span className="text-[#137333]">Correct call (+1/10)</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-[#C5221F]" aria-hidden="true" />
                      <span className="text-[#C5221F]">
                        Incorrect —{' '}
                        {currentScenario.isAllowed
                          ? 'This is accurate to the offer'
                          : 'Never promise this'}
                      </span>
                    </>
                  )}
                </div>

                <p className="text-base leading-relaxed text-[#202124]">
                  {currentScenario.explanation}
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(currentScenario.relatedQuestionNumber)}
                    className="text-sm font-medium text-[#1A73E8] hover:underline"
                  >
                    Read related script Q
                    {String(currentScenario.relatedQuestionNumber).padStart(2, '0')}
                  </button>

                  {quizIndex < GUARDRAIL_SCENARIOS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setQuizIndex((i) => i + 1)}
                      className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium"
                    >
                      <span>Next scenario</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizIndex(0);
                      }}
                      className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium"
                    >
                      <span>Practice again</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
