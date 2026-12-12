import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  MessageSquareText,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import {
  ARTICULATION_UPGRADES,
  PRE_CALL_WARMUP_ITEMS,
  SALES_LEGENDS,
  SKILL_LESSONS,
  SKILL_TRACKS,
} from '../data/salesAcademyData';
import type { AppView } from '../types/playbook';
import type {
  AcademyProgressState,
  ArticulationCategory,
  LegendFocusArea,
  SalesLegend,
  SkillLesson,
  SkillTrackId,
} from '../types/salesAcademy';
import {
  calculateAcademyProgress,
  filterArticulationUpgrades,
  filterSalesLegends,
  filterSkillLessons,
} from '../utils/salesAcademyLogic';

type AcademyTab = 'tracks' | 'legends' | 'articulation';

interface SalesAcademyViewProps {
  progress: AcademyProgressState;
  onToggleLessonComplete: (lessonId: string) => void;
  onToggleLegendStudied: (legendId: string) => void;
  onToggleWarmupItem: (itemId: string) => void;
  onResetWarmup: () => void;
  onSelectQuestion: (questionNumber: number) => void;
  onNavigateView: (view: AppView) => void;
}

const LEGEND_FOCUS_OPTIONS: (LegendFocusArea | 'all')[] = [
  'all',
  'Cold Calling',
  'Discovery',
  'Persuasion',
  'Negotiation',
  'Closing',
];

const ARTICULATION_CATEGORIES: (ArticulationCategory | 'all')[] = [
  'all',
  'Cold Opening',
  'Price & Value',
  'Handling Brush-Offs',
  'Closing & Follow-Up',
  'Voice & Tone',
];

export function SalesAcademyView({
  progress,
  onToggleLessonComplete,
  onToggleLegendStudied,
  onToggleWarmupItem,
  onResetWarmup,
  onSelectQuestion,
  onNavigateView,
}: SalesAcademyViewProps) {
  const [activeTab, setActiveTab] = useState<AcademyTab>('tracks');

  // Track & Lesson state
  const [selectedTrackId, setSelectedTrackId] = useState<SkillTrackId | 'all'>('all');
  const [lessonQuery, setLessonQuery] = useState('');
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  // Legends state
  const [legendFocus, setLegendFocus] = useState<LegendFocusArea | 'all'>('all');
  const [legendQuery, setLegendQuery] = useState('');
  const [activeLegendId, setActiveLegendId] = useState<string | null>(null);

  // Articulation Lab state
  const [articulationCategory, setArticulationCategory] = useState<ArticulationCategory | 'all'>(
    'all'
  );
  const [articulationQuery, setArticulationQuery] = useState('');
  const [practiceMode, setPracticeMode] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const summary = useMemo(
    () => calculateAcademyProgress(SKILL_LESSONS.length, SALES_LEGENDS.length, progress),
    [progress]
  );

  const filteredLessons = useMemo(
    () =>
      filterSkillLessons(SKILL_LESSONS, {
        trackId: selectedTrackId,
        query: lessonQuery,
        onlyIncomplete,
        completedIds: progress.completedLessonIds,
      }),
    [selectedTrackId, lessonQuery, onlyIncomplete, progress.completedLessonIds]
  );

  const filteredLegends = useMemo(
    () =>
      filterSalesLegends(SALES_LEGENDS, {
        focusArea: legendFocus,
        query: legendQuery,
      }),
    [legendFocus, legendQuery]
  );

  const filteredArticulation = useMemo(
    () =>
      filterArticulationUpgrades(ARTICULATION_UPGRADES, {
        category: articulationCategory,
        query: articulationQuery,
      }),
    [articulationCategory, articulationQuery]
  );

  const activeLesson: SkillLesson | null = useMemo(
    () => SKILL_LESSONS.find((l) => l.id === activeLessonId) ?? null,
    [activeLessonId]
  );

  const activeLegend: SalesLegend | null = useMemo(
    () => SALES_LEGENDS.find((l) => l.id === activeLegendId) ?? null,
    [activeLegendId]
  );

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleTabSwitch = (tab: AcademyTab) => {
    setActiveTab(tab);
    setActiveLessonId(null);
    setActiveLegendId(null);
  };

  const renderRelatedQuestions = (questionNumbers: number[]) => {
    const items = questionNumbers
      .map((num) => OBJECTIONS.find((o) => o.number === num))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    if (items.length === 0) return null;

    return (
      <div className="space-y-3 pt-5 border-t border-[#E8EAED]">
        <h3 className="text-base font-semibold text-[#202124]">
          Apply directly in Dental Monkey objection scripts
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item) => (
            <button
              key={item.number}
              type="button"
              onClick={() => onSelectQuestion(item.number)}
              className="text-left p-3.5 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors"
            >
              <span className="font-mono text-xs font-semibold text-[#1A73E8] tabular-nums">
                {item.code}
              </span>
              <p className="mt-1 text-[15px] font-medium text-[#202124] line-clamp-2">
                {item.question}
              </p>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // Detailed Lesson Reader View
  if (activeTab === 'tracks' && activeLesson) {
    const track = SKILL_TRACKS.find((t) => t.id === activeLesson.trackId);
    const isCompleted = progress.completedLessonIds.includes(activeLesson.id);
    const currentIndex = SKILL_LESSONS.findIndex((l) => l.id === activeLesson.id);
    const prevLesson = currentIndex > 0 ? SKILL_LESSONS[currentIndex - 1] : null;
    const nextLesson =
      currentIndex >= 0 && currentIndex < SKILL_LESSONS.length - 1
        ? SKILL_LESSONS[currentIndex + 1]
        : null;

    return (
      <div className="max-w-[940px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all skill tracks</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleLessonComplete(activeLesson.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-[15px] font-medium transition-colors whitespace-nowrap ${
              isCompleted
                ? 'bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]'
                : 'bg-[#1A73E8] hover:bg-[#1557B0] text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isCompleted ? 'Completed' : 'Mark Lesson Completed'}</span>
          </button>
        </div>

        <article className="space-y-7">
          <header className="pb-6 border-b border-[#DADCE0] space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368]">
              <span className="font-mono font-semibold text-[#1A73E8]">{activeLesson.code}</span>
              <span aria-hidden="true">·</span>
              <span>{track?.title}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.level}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLesson.readMinutes} min read</span>
            </div>
            <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight text-[#202124] leading-tight">
              {activeLesson.title}
            </h1>
            <p className="text-[17px] text-[#5F6368] leading-relaxed">{activeLesson.summary}</p>
          </header>

          {/* Core Concept */}
          <section className="space-y-2.5">
            <h2 className="text-xl font-semibold text-[#202124]">Why this skill works</h2>
            <p className="text-[16.5px] leading-[1.7] text-[#3C4043]">{activeLesson.coreConcept}</p>
          </section>

          {/* Step by Step */}
          <section className="p-6 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-4">
            <h2 className="text-xl font-semibold text-[#202124]">Step-by-step call execution</h2>
            <ol className="space-y-3">
              {activeLesson.stepByStep.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-[16px] leading-relaxed text-[#202124]"
                >
                  <span className="font-mono text-sm font-semibold text-[#1A73E8] tabular-nums pt-0.5 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Dental Monkey Real Call Script */}
          <section className="p-6 rounded-lg border border-[#D2E3FC] bg-[#F8FAFF] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#174EA6]">
                  Dental Monkey Clinic Call Application
                </p>
                <p className="text-[15px] text-[#5F6368] mt-0.5">
                  {activeLesson.dentalMonkeyExample.situation}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(`lesson-${activeLesson.id}`, activeLesson.dentalMonkeyExample.script)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-[#DADCE0] hover:bg-[#F1F3F4] text-sm font-medium text-[#202124] whitespace-nowrap"
              >
                {copiedId === `lesson-${activeLesson.id}` ? (
                  <>
                    <Check className="w-4 h-4 text-[#137333]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                    <span>Copy script</span>
                  </>
                )}
              </button>
            </div>
            <blockquote className="text-[17px] leading-[1.7] text-[#202124] whitespace-pre-line">
              {activeLesson.dentalMonkeyExample.script}
            </blockquote>
          </section>

          {/* Common Mistake & Practice Drill */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <section className="p-5 rounded-lg border border-[#FAD2CF] bg-[#FEF7F6] space-y-2">
              <p className="text-sm font-semibold text-[#B3261E] flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Common mistake to avoid</span>
              </p>
              <p className="text-[15.5px] leading-relaxed text-[#3C4043]">
                {activeLesson.commonMistake}
              </p>
            </section>

            <section className="p-5 rounded-lg border border-[#DADCE0] bg-white space-y-2">
              <p className="text-sm font-semibold text-[#1A73E8] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>2-Minute team practice drill</span>
              </p>
              <p className="text-[15.5px] leading-relaxed text-[#3C4043]">
                {activeLesson.practiceDrill}
              </p>
            </section>
          </div>

          {renderRelatedQuestions(activeLesson.relatedQuestionNumbers)}

          {/* Previous / Next Lesson Navigation */}
          <div className="pt-6 border-t border-[#DADCE0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => {
                  setActiveLessonId(prevLesson.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left p-4 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors sm:max-w-[46%]"
              >
                <span className="text-xs font-medium text-[#5F6368]">Previous lesson</span>
                <p className="mt-1 text-[15px] font-medium text-[#1A73E8] line-clamp-1">
                  {prevLesson.code} · {prevLesson.title}
                </p>
              </button>
            ) : (
              <div />
            )}

            {nextLesson && (
              <button
                type="button"
                onClick={() => {
                  setActiveLessonId(nextLesson.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left sm:text-right p-4 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors sm:max-w-[46%]"
              >
                <span className="text-xs font-medium text-[#5F6368]">Next lesson</span>
                <p className="mt-1 text-[15px] font-medium text-[#1A73E8] line-clamp-1">
                  {nextLesson.code} · {nextLesson.title}
                </p>
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  // Detailed Legend Deep-Dive View
  if (activeTab === 'legends' && activeLegend) {
    const isStudied = progress.studiedLegendIds.includes(activeLegend.id);

    return (
      <div className="max-w-[940px] mx-auto px-4 sm:px-8 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLegendId(null)}
            className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all sales legends</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleLegendStudied(activeLegend.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-[15px] font-medium transition-colors whitespace-nowrap ${
              isStudied
                ? 'bg-[#E6F4EA] text-[#137333] border border-[#CEEAD6]'
                : 'bg-[#1A73E8] hover:bg-[#1557B0] text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isStudied ? 'Studied' : 'Mark as Studied'}</span>
          </button>
        </div>

        <article className="space-y-7">
          <header className="pb-6 border-b border-[#DADCE0] space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368]">
              <span className="font-medium text-[#1A73E8]">{activeLegend.focusArea}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLegend.methodology}</span>
              <span aria-hidden="true">·</span>
              <span>{activeLegend.era}</span>
            </div>
            <h1 className="text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#202124] leading-tight">
              {activeLegend.name}
            </h1>
            <p className="text-[17.5px] text-[#3C4043] leading-relaxed">{activeLegend.tagline}</p>
          </header>

          {/* Core Philosophy */}
          <section className="space-y-2">
            <h2 className="text-xl font-semibold text-[#202124]">Core philosophy &amp; mindset</h2>
            <p className="text-[16.5px] leading-[1.7] text-[#3C4043]">
              {activeLegend.corePhilosophy}
            </p>
          </section>

          {/* Signature Techniques */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold text-[#202124]">
              Signature techniques ({activeLegend.signatureTechniques.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeLegend.signatureTechniques.map((tech, idx) => (
                <div
                  key={tech.name}
                  className="p-5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-2"
                >
                  <p className="font-mono text-xs font-semibold text-[#1A73E8] tabular-nums">
                    Technique 0{idx + 1}
                  </p>
                  <h3 className="text-[17px] font-semibold text-[#202124]">{tech.name}</h3>
                  <p className="text-[15.5px] leading-relaxed text-[#3C4043]">{tech.explanation}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Dental Monkey Application */}
          <section className="p-6 rounded-lg border border-[#D2E3FC] bg-[#F8FAFF] space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#174EA6]">
                  How to use {activeLegend.name}’s approach for Dental Monkey
                </p>
                <p className="text-[15px] text-[#5F6368] mt-0.5">
                  {activeLegend.dentalMonkeyApplication.scenario}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    `legend-${activeLegend.id}`,
                    activeLegend.dentalMonkeyApplication.dialogue
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-[#DADCE0] hover:bg-[#F1F3F4] text-sm font-medium text-[#202124] whitespace-nowrap"
              >
                {copiedId === `legend-${activeLegend.id}` ? (
                  <>
                    <Check className="w-4 h-4 text-[#137333]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                    <span>Copy dialogue</span>
                  </>
                )}
              </button>
            </div>
            <blockquote className="text-[17px] leading-[1.7] text-[#202124]">
              {activeLegend.dentalMonkeyApplication.dialogue}
            </blockquote>
          </section>

          {/* Ethical Boundary */}
          <section className="p-5 rounded-lg border border-[#FDE293] bg-[#FEF7E0] space-y-2">
            <p className="text-sm font-semibold text-[#B06000] flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dental Monkey ethical boundary</span>
            </p>
            <p className="text-[15.5px] leading-relaxed text-[#3C4043]">
              {activeLegend.ethicalBoundary}
            </p>
          </section>

          {renderRelatedQuestions(activeLegend.relatedQuestionNumbers)}

          {/* Jump to live practice */}
          <div className="p-5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-base font-semibold text-[#202124]">
                Ready to practice this approach live?
              </p>
              <p className="text-[15px] text-[#5F6368]">
                Test it on real clinic objections in Roleplay Studio or rehearse a full call with AI
                Sales Coach.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigateView('roleplay')}
                className="px-4 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap"
              >
                Open Roleplay Tests
              </button>
              <button
                type="button"
                onClick={() => onNavigateView('ai-coach')}
                className="px-4 py-2.5 rounded-md bg-white hover:bg-[#F1F3F4] text-[#202124] border border-[#DADCE0] text-sm font-medium whitespace-nowrap"
              >
                Practice with AI Coach
              </button>
            </div>
          </div>
        </article>
      </div>
    );
  }

  // Main Hub View
  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header & Sub-Tabs */}
      <header className="pb-6 border-b border-[#DADCE0] space-y-4">
        <nav aria-label="Breadcrumb" className="text-sm text-[#5F6368] flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigateView('overview')}
            className="hover:text-[#1A73E8] hover:underline"
          >
            Sales Central
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#202124] font-medium">Sales Skills Academy</span>
        </nav>

        <div className="space-y-2 max-w-3xl">
          <h1 className="text-[32px] sm:text-[38px] font-semibold tracking-tight text-[#202124] leading-tight">
            Sales Skills &amp; Legends Academy
          </h1>
          <p className="text-[16.5px] sm:text-[17.5px] text-[#5F6368] leading-relaxed">
            Upskill your clinic sales craft across cold calling, ethical persuasion, executive
            articulation, and time-tested frameworks from legendary sales thinkers—adapted directly
            for Dental Monkey clinic conversations.
          </p>
        </div>

        {/* Single-line 3-Tab Bar */}
        <div
          role="tablist"
          aria-label="Sales academy sections"
          className="inline-flex max-w-full overflow-x-auto bg-[#F1F3F4] p-1 rounded-lg border border-[#DADCE0]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tracks'}
            onClick={() => handleTabSwitch('tracks')}
            className={`px-4 py-2 rounded-md text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'tracks'
                ? 'bg-white text-[#1A73E8] shadow-xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Skill Tracks ({SKILL_LESSONS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'legends'}
            onClick={() => handleTabSwitch('legends')}
            className={`px-4 py-2 rounded-md text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'legends'
                ? 'bg-white text-[#1A73E8] shadow-xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Sales Legends ({SALES_LEGENDS.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'articulation'}
            onClick={() => handleTabSwitch('articulation')}
            className={`px-4 py-2 rounded-md text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'articulation'
                ? 'bg-white text-[#1A73E8] shadow-xs'
                : 'text-[#5F6368] hover:text-[#202124]'
            }`}
          >
            Articulation Lab ({ARTICULATION_UPGRADES.length})
          </button>
        </div>
      </header>

      {/* Curriculum Progress Strip (Clean Unboxed Metadata) */}
      <div className="p-4 sm:p-5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-[#5F6368] tabular-nums">
          <span className="font-semibold text-[#202124]">
            {summary.completedLessons} / {SKILL_LESSONS.length} Lessons completed
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {summary.studiedLegends} / {SALES_LEGENDS.length} Legends studied
          </span>
          <span aria-hidden="true">·</span>
          <span>{summary.percentComplete}% Academy mastery</span>
        </div>
        <div
          className="w-full sm:w-52 h-2 rounded-full bg-[#E8EAED] overflow-hidden shrink-0"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#1A73E8] transition-all duration-300"
            style={{ width: `${summary.percentComplete}%` }}
          />
        </div>
      </div>

      {/* TAB 1: SKILL TRACKS */}
      {activeTab === 'tracks' && (
        <section className="space-y-8">
          {/* 6 Core Skill Track Cards */}
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[22px] font-semibold text-[#202124]">
                Six core sales skill tracks
              </h2>
              {selectedTrackId !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedTrackId('all')}
                  className="text-sm font-medium text-[#1A73E8] hover:underline"
                >
                  Show all 6 tracks
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {SKILL_TRACKS.map((track) => {
                const trackLessons = SKILL_LESSONS.filter((l) => l.trackId === track.id);
                const doneCount = trackLessons.filter((l) =>
                  progress.completedLessonIds.includes(l.id)
                ).length;
                const isSelected = selectedTrackId === track.id;

                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      setSelectedTrackId((prev) => (prev === track.id ? 'all' : track.id))
                    }
                    className={`text-left p-5 rounded-lg border transition-colors flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'border-[#1A73E8] bg-[#F8FAFF]'
                        : 'border-[#DADCE0] hover:border-[#1A73E8] bg-white'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[#5F6368] tabular-nums">
                        <span className="font-mono font-semibold text-[#1A73E8]">
                          Track {track.index}
                        </span>
                        <span>
                          {doneCount}/{trackLessons.length} done
                        </span>
                      </div>
                      <h3 className="text-[18px] font-semibold text-[#202124]">{track.title}</h3>
                      <p className="text-[14.5px] leading-relaxed text-[#5F6368]">{track.summary}</p>
                    </div>
                    <p className="text-[13.5px] font-medium text-[#1A73E8]">
                      {isSelected ? 'Showing track lessons' : `Filter ${track.shortTitle} lessons`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Filter Row for Lessons */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <label htmlFor="academy-lesson-search" className="sr-only">
                  Search sales skill lessons
                </label>
                <Search
                  className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="academy-lesson-search"
                  type="search"
                  value={lessonQuery}
                  onChange={(e) => setLessonQuery(e.target.value)}
                  placeholder="Search cold calling, tonality, discovery, closing..."
                  className="w-full h-11 pl-10 pr-4 rounded-md bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#5F6368] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOnlyIncomplete((v) => !v)}
                  className={`px-3.5 py-2 rounded-md text-sm font-medium border transition-colors whitespace-nowrap ${
                    onlyIncomplete
                      ? 'bg-[#E8F0FE] text-[#1A73E8] border-[#D2E3FC]'
                      : 'bg-white text-[#3C4043] border-[#DADCE0] hover:bg-[#F8F9FA]'
                  }`}
                >
                  {onlyIncomplete ? 'Showing uncompleted only' : 'Hide completed'}
                </button>
                <span className="text-sm text-[#5F6368] tabular-nums whitespace-nowrap">
                  {filteredLessons.length} lessons
                </span>
              </div>
            </div>

            {filteredLessons.length > 0 ? (
              <div className="divide-y divide-[#E8EAED] border border-[#DADCE0] rounded-lg bg-white overflow-hidden">
                {filteredLessons.map((lesson) => {
                  const track = SKILL_TRACKS.find((t) => t.id === lesson.trackId);
                  const isDone = progress.completedLessonIds.includes(lesson.id);

                  return (
                    <article
                      key={lesson.id}
                      className="p-5 sm:p-6 hover:bg-[#F8F9FA] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368] tabular-nums">
                          <span className="font-mono font-semibold text-[#1A73E8]">
                            {lesson.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{track?.shortTitle}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lesson.level}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lesson.readMinutes} min read</span>
                          {isDone && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#137333] font-medium">Completed</span>
                            </>
                          )}
                        </div>
                        <h3 className="text-[18.5px] font-semibold text-[#202124]">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveLessonId(lesson.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="text-left hover:text-[#1A73E8] transition-colors"
                          >
                            {lesson.title}
                          </button>
                        </h3>
                        <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
                          {lesson.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveLessonId(lesson.id);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-white hover:bg-[#E8F0FE] text-[#1A73E8] border border-[#DADCE0] hover:border-[#1A73E8] text-sm font-medium transition-colors whitespace-nowrap"
                        >
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                          <span>Read lesson</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] text-center space-y-2">
                <p className="text-base font-medium text-[#202124]">
                  No lessons matched your current filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrackId('all');
                    setLessonQuery('');
                    setOnlyIncomplete(false);
                  }}
                  className="text-sm font-medium text-[#1A73E8] hover:underline"
                >
                  Reset lesson filters
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 2: SALES LEGENDS */}
      {activeTab === 'legends' && (
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {LEGEND_FOCUS_OPTIONS.map((focus) => {
                const active = legendFocus === focus;
                return (
                  <button
                    key={focus}
                    type="button"
                    onClick={() => setLegendFocus(focus)}
                    className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1A73E8] text-white'
                        : 'bg-[#F8F9FA] text-[#3C4043] border border-[#DADCE0] hover:bg-[#F1F3F4]'
                    }`}
                  >
                    {focus === 'all' ? 'All approaches (8)' : focus}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <label htmlFor="academy-legend-search" className="sr-only">
                Search sales legends and frameworks
              </label>
              <Search
                className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="academy-legend-search"
                type="search"
                value={legendQuery}
                onChange={(e) => setLegendQuery(e.target.value)}
                placeholder="Search Voss, SPIN, Sandler..."
                className="w-full h-11 pl-10 pr-4 rounded-md bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#5F6368] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
              />
            </div>
          </div>

          {filteredLegends.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredLegends.map((legend) => {
                const isStudied = progress.studiedLegendIds.includes(legend.id);
                return (
                  <article
                    key={legend.id}
                    className="p-6 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5F6368]">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#1A73E8]">{legend.focusArea}</span>
                          <span aria-hidden="true">·</span>
                          <span>{legend.signatureTechniques.length} techniques</span>
                        </div>
                        {isStudied && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#137333]">
                            <Award className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Studied</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-[21px] font-semibold text-[#202124]">{legend.name}</h3>
                        <p className="text-[15px] font-medium text-[#5F6368] mt-0.5">
                          {legend.methodology}
                        </p>
                      </div>

                      <p className="text-[15.5px] leading-relaxed text-[#3C4043]">
                        {legend.tagline}
                      </p>

                      <div className="pt-3 border-t border-[#E8EAED] text-sm text-[#5F6368]">
                        <strong className="font-medium text-[#202124]">Key moves: </strong>
                        {legend.signatureTechniques.map((t) => t.name).join(' · ')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E8EAED]">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveLegendId(legend.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1A73E8] hover:text-[#1557B0] whitespace-nowrap"
                      >
                        <span>Study framework &amp; Dental Monkey script</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="p-8 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] text-center space-y-2">
              <p className="text-base font-medium text-[#202124]">
                No sales legend matched “{legendQuery.trim()}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setLegendFocus('all');
                  setLegendQuery('');
                }}
                className="text-sm font-medium text-[#1A73E8] hover:underline"
              >
                Show all 8 legends
              </button>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: ARTICULATION LAB */}
      {activeTab === 'articulation' && (
        <section className="space-y-8">
          {/* 3-Minute Pre-Call Warmup */}
          <div className="p-6 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-[#202124]">
                  Pre-call 3-minute voice &amp; mindset warmup
                </h2>
                <p className="text-[15px] text-[#5F6368] mt-0.5">
                  Run through these four resets before starting a clinic calling block (
                  {progress.checkedWarmupIds.length}/{PRE_CALL_WARMUP_ITEMS.length} ready).
                </p>
              </div>
              {progress.checkedWarmupIds.length > 0 && (
                <button
                  type="button"
                  onClick={onResetWarmup}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#DADCE0] hover:bg-[#F1F3F4] text-sm font-medium text-[#3C4043] whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset warmup</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {PRE_CALL_WARMUP_ITEMS.map((item) => {
                const checked = progress.checkedWarmupIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleWarmupItem(item.id)}
                    aria-pressed={checked}
                    className={`text-left p-4 rounded-lg border transition-colors flex items-start gap-3 ${
                      checked
                        ? 'border-[#CEEAD6] bg-[#F4FBF6]'
                        : 'border-[#DADCE0] bg-white hover:border-[#1A73E8]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#137333] border-[#137333] text-white'
                          : 'border-[#9AA0A6] bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <div className="space-y-1">
                      <p
                        className={`text-[15.5px] font-semibold ${
                          checked ? 'text-[#137333]' : 'text-[#202124]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[14.5px] text-[#5F6368] leading-relaxed">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weak vs Strong Articulation Upgrades */}
          <div className="space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-semibold text-[#202124]">
                  Weak vs. strong phrasing decoder
                </h2>
                <p className="text-[15.5px] text-[#5F6368] mt-1">
                  Replace hesitant, defensive, or pushy phrasing with calm, peer-level articulation.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPracticeMode((v) => !v);
                  setRevealedIds({});
                }}
                aria-pressed={practiceMode}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border transition-colors whitespace-nowrap self-start lg:self-auto ${
                  practiceMode
                    ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                    : 'bg-white text-[#202124] border-[#DADCE0] hover:bg-[#F8F9FA]'
                }`}
              >
                {practiceMode ? (
                  <>
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                    <span>Practice Mode ON (Answers Hidden)</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>Enable Practice Mode</span>
                  </>
                )}
              </button>
            </div>

            {/* Category Filters + Search */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {ARTICULATION_CATEGORIES.map((cat) => {
                  const active = articulationCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setArticulationCategory(cat)}
                      className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1A73E8] text-white'
                          : 'bg-[#F8F9FA] text-[#3C4043] border border-[#DADCE0] hover:bg-[#F1F3F4]'
                      }`}
                    >
                      {cat === 'all' ? 'All situations (12)' : cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-64 shrink-0">
                <label htmlFor="articulation-search" className="sr-only">
                  Search phrasing upgrades
                </label>
                <Search
                  className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="articulation-search"
                  type="search"
                  value={articulationQuery}
                  onChange={(e) => setArticulationQuery(e.target.value)}
                  placeholder="Search WhatsApp, GST, price..."
                  className="w-full h-11 pl-10 pr-4 rounded-md bg-white border border-[#DADCE0] text-[15px] text-[#202124] placeholder:text-[#5F6368] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
                />
              </div>
            </div>

            {/* Upgrade Cards */}
            <div className="space-y-5">
              {filteredArticulation.map((item) => {
                const isRevealed = !practiceMode || Boolean(revealedIds[item.id]);

                return (
                  <article
                    key={item.id}
                    className="p-5 sm:p-6 rounded-lg border border-[#DADCE0] bg-white space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368]">
                        <span className="font-medium text-[#1A73E8]">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#202124] font-medium">{item.context}</span>
                      </div>

                      {isRevealed && (
                        <button
                          type="button"
                          onClick={() => handleCopyText(item.id, item.strongPhrase)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DADCE0] hover:bg-[#F8F9FA] text-xs font-medium text-[#202124] whitespace-nowrap"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#137333]" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#5F6368]" aria-hidden="true" />
                              <span>Copy strong line</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Weak phrasing */}
                      <div className="p-4 rounded-lg border border-[#FAD2CF] bg-[#FEF7F6] space-y-2">
                        <p className="text-xs font-semibold text-[#B3261E]">
                          Instead of saying (weak phrasing)
                        </p>
                        <p className="text-[16px] leading-relaxed text-[#202124]">
                          {item.weakPhrase}
                        </p>
                        <p className="text-sm text-[#5F6368] leading-relaxed">{item.whyItFails}</p>
                      </div>

                      {/* Strong phrasing */}
                      {isRevealed ? (
                        <div className="p-4 rounded-lg border border-[#CEEAD6] bg-[#F4FBF6] space-y-2">
                          <p className="text-xs font-semibold text-[#137333]">
                            Say this instead (confident articulation)
                          </p>
                          <p className="text-[16px] leading-relaxed text-[#202124] font-medium">
                            {item.strongPhrase}
                          </p>
                          <p className="text-sm text-[#3C4043] leading-relaxed">
                            {item.whyItWorks}
                          </p>
                        </div>
                      ) : (
                        <div className="p-4 rounded-lg border border-dashed border-[#DADCE0] bg-[#F8F9FA] flex flex-col items-start justify-center gap-3">
                          <p className="text-[15px] text-[#5F6368] leading-relaxed">
                            Speak your own upgraded, calm version out loud first—avoiding filler
                            words and high-pressure claims—then reveal the model phrasing.
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap"
                          >
                            <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                            <span>Reveal Pro Phrasing</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {isRevealed && (
                      <p className="text-[14.5px] text-[#5F6368]">
                        <strong className="font-semibold text-[#202124]">Voice delivery tip:</strong>{' '}
                        {item.deliveryTip}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
