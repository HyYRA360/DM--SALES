import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  Loader2,
  Mic,
  RotateCcw,
  Shuffle,
  Square,
  XCircle,
} from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES } from '../data/playbookReference';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { gradeSalesReply } from '../services/aiApi';
import type {
  CompletedMockTest,
  MockTestQuestionAttempt,
  MockTestSetId,
  ObjectionScript,
  PracticeStatus,
} from '../types/playbook';
import {
  MOCK_TEST_SETS,
  buildMockTestQuestions,
  calculateMockTestSummary,
} from '../utils/evaluationLogic';

interface MockTestRunnerProps {
  completedTests: CompletedMockTest[];
  onSaveCompletedTest: (record: CompletedMockTest) => void;
  onClearTestHistory: () => void;
  onSetPracticeStatus: (questionNumber: number, status: PracticeStatus) => void;
  onSelectQuestion: (questionNumber: number) => void;
}

type RunnerStage = 'lobby' | 'taking' | 'report';

export function MockTestRunner({
  completedTests,
  onSaveCompletedTest,
  onClearTestHistory,
  onSetPracticeStatus,
  onSelectQuestion,
}: MockTestRunnerProps) {
  const [stage, setStage] = useState<RunnerStage>('lobby');
  const [activeSetId, setActiveSetId] = useState<MockTestSetId>('random-mock');
  const [examQuestions, setExamQuestions] = useState<ObjectionScript[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attempts, setAttempts] = useState<MockTestQuestionAttempt[]>([]);

  const [answerText, setAnswerText] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);

  const feedbackRef = useRef<HTMLDivElement>(null);

  const voiceRecorder = useVoiceRecorder({
    context: 'rep',
    onTranscribed: (transcript) => {
      setAnswerText((prev) => (prev ? `${prev} ${transcript}` : transcript));
    },
  });

  const activeSetMeta = useMemo(
    () => MOCK_TEST_SETS.find((s) => s.id === activeSetId) ?? MOCK_TEST_SETS[0],
    [activeSetId]
  );

  const bestScoreBySet = useMemo(() => {
    const map: Partial<Record<MockTestSetId, { best: number; max: number }>> = {};
    for (const rec of completedTests) {
      const existing = map[rec.testSetId];
      const recPct = rec.maxMarks > 0 ? rec.totalMarks / rec.maxMarks : 0;
      const existPct = existing && existing.max > 0 ? existing.best / existing.max : -1;
      if (!existing || recPct > existPct) {
        map[rec.testSetId] = { best: rec.totalMarks, max: rec.maxMarks };
      }
    }
    return map;
  }, [completedTests]);

  const startTest = (setId: MockTestSetId) => {
    const questions = buildMockTestQuestions(OBJECTIONS, setId, Date.now());
    setActiveSetId(setId);
    setExamQuestions(questions);
    setCurrentIdx(0);
    setAttempts([]);
    setAnswerText('');
    setShowHint(false);
    setGradeError(null);
    voiceRecorder.clearError();
    setStage('taking');
  };

  const currentQuestion = examQuestions[currentIdx] ?? null;
  const currentAttempt = currentQuestion
    ? attempts.find((a) => a.questionNumber === currentQuestion.number) ?? null
    : null;

  const runningMarks = attempts.reduce((sum, a) => sum + a.grade.markOutOf10, 0);

  const handleSubmitCurrentAnswer = async () => {
    if (!currentQuestion || grading) return;
    const clean = answerText.trim();
    if (clean.length < 5) {
      setGradeError('Speak or type your answer before submitting for grading.');
      return;
    }

    setGradeError(null);
    setGrading(true);
    try {
      const grade = await gradeSalesReply({
        replyText: clean,
        objectionText: currentQuestion.question,
        questionNumber: currentQuestion.number,
      });

      const attempt: MockTestQuestionAttempt = {
        questionNumber: currentQuestion.number,
        code: currentQuestion.code,
        question: currentQuestion.question,
        categoryId: currentQuestion.categoryId,
        userReply: clean,
        grade,
      };

      setAttempts((prev) => [
        ...prev.filter((a) => a.questionNumber !== currentQuestion.number),
        attempt,
      ]);

      // Automatically sync practice readiness from test performance
      if (grade.markOutOf10 >= 8) {
        onSetPracticeStatus(currentQuestion.number, 'mastered');
      } else if (grade.markOutOf10 <= 5) {
        onSetPracticeStatus(currentQuestion.number, 'needs-review');
      }

      window.setTimeout(() => {
        feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Could not grade this answer.');
    } finally {
      setGrading(false);
    }
  };

  const finishExam = (finalAttempts: MockTestQuestionAttempt[]) => {
    if (finalAttempts.length === 0) {
      setStage('lobby');
      return;
    }
    const summary = calculateMockTestSummary(finalAttempts);
    const record: CompletedMockTest = {
      id: `test-${Date.now()}`,
      testSetId: activeSetId,
      testTitle: activeSetMeta.title,
      completedAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      totalMarks: summary.totalMarks,
      maxMarks: summary.maxMarks,
      averageOutOf10: summary.averageOutOf10,
      band: summary.band,
      questionMarks: finalAttempts.map((a) => ({
        code: a.code,
        questionNumber: a.questionNumber,
        markOutOf10: a.grade.markOutOf10,
      })),
    };
    onSaveCompletedTest(record);
    setStage('report');
  };

  const handleNextOrFinish = () => {
    if (currentIdx + 1 < examQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setAnswerText('');
      setShowHint(false);
      setGradeError(null);
      voiceRecorder.clearError();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      finishExam(attempts);
    }
  };

  // --- STAGE 1: TEST LOBBY (5 SEPARATE 10-QUESTION TESTS + RANDOM MOCK EXAM) ---
  if (stage === 'lobby') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOCK_TEST_SETS.map((testSet) => {
            const isRandom = testSet.id === 'random-mock';
            const best = bestScoreBySet[testSet.id];

            return (
              <article
                key={testSet.id}
                className={`p-5 sm:p-6 rounded-lg border flex flex-col justify-between gap-4 transition-colors ${
                  isRandom
                    ? 'border-[#D2E3FC] bg-[#F8FAFF]'
                    : 'border-[#DADCE0] bg-white hover:border-[#1A73E8]/60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5F6368] tabular-nums">
                    <span
                      className={`font-mono font-semibold ${
                        isRandom ? 'text-[#174EA6]' : 'text-[#1A73E8]'
                      }`}
                    >
                      {testSet.rangeLabel}
                    </span>
                    {best && (
                      <span className="font-medium text-[#137333]">
                        Best: {best.best}/{best.max}
                      </span>
                    )}
                  </div>

                  <h2 className="text-[19px] font-semibold text-[#202124] leading-snug">
                    {testSet.title}
                  </h2>

                  <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
                    {testSet.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#E8EAED]">
                  <span className="text-sm text-[#5F6368]">Graded out of 10 per question</span>
                  <button
                    type="button"
                    onClick={() => startTest(testSet.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                      isRandom
                        ? 'bg-[#1A73E8] hover:bg-[#1557B0] text-white'
                        : 'bg-white border border-[#DADCE0] hover:border-[#1A73E8] text-[#1A73E8]'
                    }`}
                  >
                    {isRandom ? (
                      <Shuffle className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{isRandom ? 'Start Random Mock' : `Start ${testSet.shortLabel}`}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Past Mock Test History */}
        {completedTests.length > 0 && (
          <section className="border border-[#DADCE0] rounded-lg bg-white overflow-hidden">
            <div className="px-5 py-4 bg-[#F8F9FA] border-b border-[#DADCE0] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-[#202124]">Recent Evaluation Scores</h2>
                <p className="text-sm text-[#5F6368]">
                  Saved locally in your browser so you can track improvement across tests.
                </p>
              </div>
              <button
                type="button"
                onClick={onClearTestHistory}
                className="text-sm font-medium text-[#5F6368] hover:text-[#C5221F]"
              >
                Clear history
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#DADCE0] bg-white text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                    <th className="py-3 px-5">Test</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Total Score</th>
                    <th className="py-3 px-4">Avg / 10</th>
                    <th className="py-3 px-5">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EAED] text-[15px]">
                  {completedTests.slice(0, 8).map((rec) => (
                    <tr key={rec.id} className="hover:bg-[#F8F9FA]">
                      <td className="py-3.5 px-5 font-medium text-[#202124]">{rec.testTitle}</td>
                      <td className="py-3.5 px-4 text-[#5F6368] whitespace-nowrap">
                        {rec.completedAt}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#202124] tabular-nums">
                        {rec.totalMarks} / {rec.maxMarks}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#202124] tabular-nums">
                        {rec.averageOutOf10} / 10
                      </td>
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            rec.band === 'Distinction'
                              ? 'text-[#137333]'
                              : rec.band === 'Passed'
                              ? 'text-[#1A73E8]'
                              : 'text-[#B06000]'
                          }`}
                        >
                          {rec.band}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    );
  }

  // --- STAGE 2: TAKING 10-QUESTION EXAM ---
  if (stage === 'taking' && currentQuestion) {
    const categoryTitle =
      CATEGORIES.find((c) => c.id === currentQuestion.categoryId)?.title ?? '';

    return (
      <div className="space-y-5">
        {/* Exam Status Header */}
        <div className="p-4 sm:p-5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#1A73E8]">{activeSetMeta.title}</p>
              <p className="text-base font-semibold text-[#202124] tabular-nums">
                Question {currentIdx + 1} of {examQuestions.length}
                {attempts.length > 0 && (
                  <span className="font-normal text-[#5F6368]">
                    {' '}
                    · Running score: <strong className="text-[#202124]">{runningMarks}</strong> /{' '}
                    {attempts.length * 10}
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {attempts.length > 0 && (
                <button
                  type="button"
                  onClick={() => finishExam(attempts)}
                  className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
                >
                  Finish &amp; view report ({attempts.length}/{examQuestions.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setStage('lobby')}
                className="text-sm font-medium text-[#5F6368] hover:text-[#202124] whitespace-nowrap"
              >
                Exit test
              </button>
            </div>
          </div>

          {/* 10-Segment Question Progress Bar */}
          <div className="grid grid-cols-10 gap-1.5" aria-label="Test progress">
            {examQuestions.map((q, idx) => {
              const att = attempts.find((a) => a.questionNumber === q.number);
              const isCurrent = idx === currentIdx;
              let colorClass = 'bg-[#DADCE0]';
              if (att) {
                colorClass =
                  att.grade.markOutOf10 >= 8
                    ? 'bg-[#137333]'
                    : att.grade.markOutOf10 >= 6
                    ? 'bg-[#F9AB00]'
                    : 'bg-[#C5221F]';
              } else if (isCurrent) {
                colorClass = 'bg-[#1A73E8]';
              }
              return (
                <div
                  key={q.number}
                  title={`Q${idx + 1} (${q.code})${att ? ` — ${att.grade.markOutOf10}/10` : ''}`}
                  className={`h-2.5 rounded-sm transition-colors ${colorClass}`}
                />
              );
            })}
          </div>
        </div>

        {/* Question & Answer Card */}
        <div className="border border-[#DADCE0] rounded-lg bg-white overflow-hidden">
          <div className="p-6 sm:p-8 space-y-5 border-b border-[#DADCE0]">
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368] tabular-nums">
              <span className="font-mono font-semibold text-[#1A73E8]">
                {currentQuestion.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>{categoryTitle}</span>
              <span aria-hidden="true">·</span>
              <span>Worth 10 marks</span>
            </div>

            <blockquote className="text-[24px] sm:text-[28px] leading-[1.3] font-semibold text-[#202124]">
              “{currentQuestion.question}”
            </blockquote>

            {/* Optional Hint */}
            {!currentAttempt && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  aria-expanded={showHint}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] hover:underline"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                  <span>{showHint ? 'Hide hint' : 'Need a hint? See underlying concern'}</span>
                </button>
                {showHint && (
                  <div className="mt-2.5 p-4 rounded-md bg-[#F8F9FA] border border-[#DADCE0] text-[15.5px] leading-relaxed text-[#3C4043]">
                    <strong className="font-semibold text-[#202124]">
                      What they are really asking:{' '}
                    </strong>
                    {currentQuestion.reallyAsking}
                  </div>
                )}
              </div>
            )}

            {/* Answer Input + Voice Recording */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="mock-test-answer-input"
                  className="text-sm font-medium text-[#202124]"
                >
                  Your answer to the dental clinic owner
                </label>
                {!currentAttempt && (
                  <button
                    type="button"
                    onClick={
                      voiceRecorder.recording
                        ? voiceRecorder.stopRecording
                        : voiceRecorder.startRecording
                    }
                    disabled={voiceRecorder.transcribing || grading}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border text-sm font-medium whitespace-nowrap transition-colors ${
                      voiceRecorder.recording
                        ? 'bg-[#FCE8E6] border-[#C5221F] text-[#C5221F]'
                        : 'bg-white border-[#DADCE0] text-[#202124] hover:bg-[#F8F9FA]'
                    }`}
                  >
                    {voiceRecorder.transcribing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#1A73E8]" aria-hidden="true" />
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
                )}
              </div>

              <textarea
                id="mock-test-answer-input"
                rows={4}
                value={currentAttempt ? currentAttempt.userReply : answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                disabled={Boolean(currentAttempt) || grading}
                placeholder="Lead with a direct factual answer, avoid prohibited guarantees or guessing unconfirmed terms, and close with a helpful next question..."
                className="w-full p-4 rounded-md border border-[#DADCE0] bg-[#F8F9FA] focus:bg-white focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20 disabled:opacity-80 text-base text-[#202124] placeholder:text-[#5F6368]"
              />

              {(gradeError || voiceRecorder.error) && (
                <p role="alert" className="text-sm text-[#C5221F]">
                  {gradeError || voiceRecorder.error}
                </p>
              )}
            </div>

            {!currentAttempt && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleSubmitCurrentAnswer}
                  disabled={grading || voiceRecorder.transcribing || answerText.trim().length < 5}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] disabled:bg-[#DADCE0] disabled:text-[#5F6368] text-white text-[15.5px] font-medium whitespace-nowrap transition-colors"
                >
                  {grading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Evaluating answer (/10)...</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Submit &amp; Mark (/10)</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Graded Mark Out of 10 + Official Benchmark Comparison */}
          {currentAttempt && (
            <div ref={feedbackRef} className="p-6 sm:p-7 bg-[#F8F9FA] space-y-5">
              {/* Mark Header */}
              <div className="p-5 rounded-lg bg-white border border-[#DADCE0] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#5F6368]">
                      Your Mark for {currentQuestion.code}
                    </p>
                    <div className="flex items-baseline gap-3 tabular-nums">
                      <span
                        className={`text-4xl font-bold font-mono ${
                          currentAttempt.grade.markOutOf10 >= 8
                            ? 'text-[#137333]'
                            : currentAttempt.grade.markOutOf10 >= 6
                            ? 'text-[#B06000]'
                            : 'text-[#C5221F]'
                        }`}
                      >
                        {currentAttempt.grade.markOutOf10} / 10
                      </span>
                      <span className="text-sm text-[#5F6368]">
                        ({Math.round(currentAttempt.grade.rubricConfidence * 100)}% grading
                        confidence)
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextOrFinish}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[15.5px] font-medium whitespace-nowrap transition-colors"
                  >
                    <span>
                      {currentIdx + 1 < examQuestions.length
                        ? `Next Question (${currentIdx + 2} / ${examQuestions.length})`
                        : 'Finish & View Report Card'}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-[15.5px] text-[#202124] leading-relaxed">
                  {currentAttempt.grade.rubricLabel}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {currentAttempt.grade.gates.map((gate) => (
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

              {/* Official Playbook Benchmark */}
              <div className="p-5 rounded-lg bg-white border border-[#D2E3FC] space-y-2">
                <p className="text-sm font-semibold text-[#174EA6]">
                  Official Playbook Direct Answer
                </p>
                <p className="text-[16.5px] leading-[1.7] text-[#202124]">
                  {currentQuestion.directAnswer}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4.5 rounded-lg bg-white border border-[#DADCE0] space-y-1.5">
                  <p className="text-sm font-semibold text-[#202124]">Suggested Next Question</p>
                  <p className="text-[15.5px] text-[#202124] leading-relaxed">
                    “{currentQuestion.nextQuestion}”
                  </p>
                </div>
                <div className="p-4.5 rounded-lg bg-[#FEF7E0] border border-[#F9AB00]/50 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#B06000]">
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Do Not Promise</span>
                  </div>
                  <p className="text-[15px] text-[#3C4043] leading-relaxed">
                    {currentQuestion.doNotPromise}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- STAGE 3: FINAL MOCK TEST REPORT CARD ---
  const summary = calculateMockTestSummary(attempts);

  return (
    <div className="space-y-6">
      <div className="p-6 sm:p-8 rounded-lg border border-[#DADCE0] bg-white space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#DADCE0]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A73E8]">
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Evaluation Report Card · {activeSetMeta.title}</span>
            </div>
            <h2 className="text-[28px] sm:text-[32px] font-semibold text-[#202124]">
              {summary.band === 'Distinction'
                ? 'Call-Ready Distinction'
                : summary.band === 'Passed'
                ? 'Passed — Solid Sales Readiness'
                : 'Needs Coaching Before Live Calls'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => startTest(activeSetId)}
              className="inline-flex items-center gap-1.5 px-4.5 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retake Test</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('lobby')}
              className="px-4.5 py-2.5 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-[#202124] text-sm font-medium whitespace-nowrap"
            >
              Choose Another Test
            </button>
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DADCE0] border border-[#DADCE0] rounded-lg overflow-hidden">
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Total Score</p>
            <p
              className={`mt-1 font-mono text-[28px] font-bold tabular-nums ${
                summary.band === 'Distinction'
                  ? 'text-[#137333]'
                  : summary.band === 'Passed'
                  ? 'text-[#1A73E8]'
                  : 'text-[#C5221F]'
              }`}
            >
              {summary.totalMarks} / {summary.maxMarks}
            </p>
          </div>
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Average Mark</p>
            <p className="mt-1 font-mono text-[28px] font-bold text-[#202124] tabular-nums">
              {summary.averageOutOf10} / 10
            </p>
          </div>
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Passed (≥ 6/10)</p>
            <p className="mt-1 font-mono text-[28px] font-bold text-[#202124] tabular-nums">
              {summary.passedQuestions} / {attempts.length}
            </p>
          </div>
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Guardrail Flags</p>
            <p
              className={`mt-1 font-mono text-[28px] font-bold tabular-nums ${
                summary.guardrailFlags === 0 ? 'text-[#137333]' : 'text-[#C5221F]'
              }`}
            >
              {summary.guardrailFlags}
            </p>
          </div>
        </div>

        {/* Question-by-Question Breakdown */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-[#202124]">Question-by-Question Marks</h3>
          <ul className="divide-y divide-[#DADCE0] border border-[#DADCE0] rounded-lg overflow-hidden">
            {attempts.map((att, index) => (
              <li
                key={att.questionNumber}
                className="p-4.5 sm:p-5 bg-white hover:bg-[#F8F9FA] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368] tabular-nums">
                    <span className="font-mono font-semibold text-[#1A73E8]">
                      #{index + 1} · {att.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {att.grade.gates.filter((g) => g.passed).length}/4 playbook gates passed
                    </span>
                  </div>
                  <p className="text-base font-medium text-[#202124]">{att.question}</p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span
                    className={`font-mono text-xl font-bold tabular-nums ${
                      att.grade.markOutOf10 >= 8
                        ? 'text-[#137333]'
                        : att.grade.markOutOf10 >= 6
                        ? 'text-[#B06000]'
                        : 'text-[#C5221F]'
                    }`}
                  >
                    {att.grade.markOutOf10} / 10
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(att.questionNumber)}
                    className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
                  >
                    Review script
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
