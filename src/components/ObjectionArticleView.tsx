import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Copy,
  Mic,
} from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES } from '../data/playbookReference';
import type { CategoryId, ObjectionScript, PracticeStatus } from '../types/playbook';
import { getAdjacentObjections } from '../utils/playbookLogic';

interface ObjectionArticleViewProps {
  objection: ObjectionScript;
  isBookmarked: boolean;
  practiceStatus: PracticeStatus;
  onToggleBookmark: (questionNumber: number) => void;
  onSetPracticeStatus: (questionNumber: number, status: PracticeStatus) => void;
  onSelectQuestion: (questionNumber: number) => void;
  onSelectCategory: (categoryId: CategoryId | 'all') => void;
  onNavigateOverview: () => void;
  onPracticeThisQuestion: (questionNumber: number) => void;
}

const TOC_ITEMS = [
  { id: 'direct-answer', label: 'Direct answer' },
  { id: 'really-asking', label: 'What they are really asking' },
  { id: 'salesperson-move', label: 'Salesperson move' },
  { id: 'illustrative-example', label: 'Illustrative example' },
  { id: 'next-question', label: 'Next question to ask' },
  { id: 'do-not-promise', label: 'Do not promise' },
];

export function ObjectionArticleView({
  objection,
  isBookmarked,
  practiceStatus,
  onToggleBookmark,
  onSetPracticeStatus,
  onSelectQuestion,
  onSelectCategory,
  onNavigateOverview,
  onPracticeThisQuestion,
}: ObjectionArticleViewProps) {
  const [copiedField, setCopiedField] = useState<'direct' | 'next' | null>(null);

  const category = CATEGORIES.find((c) => c.id === objection.categoryId);
  const { prev, next } = getAdjacentObjections(OBJECTIONS, objection.number);

  const relatedQuestions = OBJECTIONS.filter(
    (o) => o.categoryId === objection.categoryId && o.number !== objection.number
  ).slice(0, 4);

  const copyText = async (field: 'direct' | 'next', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField((curr) => (curr === field ? null : curr)), 1800);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8 flex items-start gap-10">
      {/* Center Reading Column */}
      <article className="min-w-0 flex-1 max-w-[780px] space-y-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-sm text-[#5F6368] flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            onClick={onNavigateOverview}
            className="hover:text-[#1A73E8] hover:underline"
          >
            Sales Central
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="hover:text-[#1A73E8] hover:underline"
          >
            Objections
          </button>
          <span aria-hidden="true">/</span>
          {category && (
            <>
              <button
                type="button"
                onClick={() => onSelectCategory(category.id)}
                className="hover:text-[#1A73E8] hover:underline"
              >
                {category.title}
              </button>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="font-mono text-[#202124] font-medium">{objection.code}</span>
        </nav>

        {/* Title & Metadata */}
        <header className="space-y-4 pb-6 border-b border-[#DADCE0]">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#5F6368]">
            <span className="font-mono font-semibold text-[#1A73E8] tabular-nums">
              Question {objection.number} of 50
            </span>
            <span aria-hidden="true">·</span>
            <span>{category?.title}</span>
            <span aria-hidden="true">·</span>
            <span>
              {practiceStatus === 'mastered'
                ? 'Mastered'
                : practiceStatus === 'needs-review'
                ? 'Needs review'
                : 'Unpracticed'}
            </span>
          </div>

          <h1 className="text-[28px] sm:text-[36px] leading-[1.2] font-semibold tracking-tight text-[#202124]">
            {objection.question}
          </h1>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => copyText('direct', objection.directAnswer)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap transition-colors"
            >
              {copiedField === 'direct' ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Direct Answer Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Direct Answer</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(objection.number)}
              aria-pressed={isBookmarked}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md border text-sm font-medium whitespace-nowrap transition-colors ${
                isBookmarked
                  ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1A73E8]'
                  : 'bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F8F9FA]'
              }`}
            >
              <Bookmark
                className="w-4 h-4"
                fill={isBookmarked ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{isBookmarked ? 'Bookmarked' : 'Bookmark Script'}</span>
            </button>

            <button
              type="button"
              onClick={() => onPracticeThisQuestion(objection.number)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F8F9FA] text-sm font-medium text-[#3C4043] whitespace-nowrap transition-colors"
            >
              <Mic className="w-4 h-4 text-[#1A73E8]" aria-hidden="true" />
              <span>Practice in Roleplay</span>
            </button>
          </div>
        </header>

        {/* 1. Direct Answer */}
        <section
          id="direct-answer"
          className="scroll-mt-24 p-6 sm:p-7 rounded-lg bg-[#F8FAFD] border border-[#D2E3FC] space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[#174EA6]">
              Direct answer — lead with this on the call
            </h2>
            <button
              type="button"
              onClick={() => copyText('direct', objection.directAnswer)}
              className="text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
            >
              {copiedField === 'direct' ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="text-[18px] leading-[1.75] text-[#202124]">{objection.directAnswer}</p>
        </section>

        {/* 2. What They Are Really Asking */}
        <section id="really-asking" className="scroll-mt-24 space-y-2.5">
          <h2 className="text-[22px] font-semibold text-[#202124]">
            What they are really asking
          </h2>
          <p className="text-[17px] leading-[1.75] text-[#3C4043]">{objection.reallyAsking}</p>
        </section>

        {/* 3. Salesperson Move */}
        <section id="salesperson-move" className="scroll-mt-24 space-y-2.5">
          <h2 className="text-[22px] font-semibold text-[#202124]">Salesperson move</h2>
          <p className="text-[17px] leading-[1.75] text-[#3C4043]">{objection.salespersonMove}</p>
        </section>

        {/* 4. Illustrative Example */}
        <section
          id="illustrative-example"
          className="scroll-mt-24 p-6 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] space-y-2.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-[18px] font-semibold text-[#202124]">Illustrative example</h2>
            <span className="text-[13.5px] text-[#5F6368]">
              Hypothetical training scenario — not a client case study
            </span>
          </div>
          <p className="text-[16.5px] leading-[1.7] text-[#3C4043]">
            {objection.illustrativeExample}
          </p>
        </section>

        {/* 5. Next Question */}
        <section
          id="next-question"
          className="scroll-mt-24 p-6 rounded-lg bg-white border border-[#DADCE0] space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[18px] font-semibold text-[#202124]">Next question to ask</h2>
            <button
              type="button"
              onClick={() => copyText('next', objection.nextQuestion)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1A73E8] hover:underline whitespace-nowrap"
            >
              {copiedField === 'next' ? (
                <>
                  <Check className="w-4 h-4 text-[#137333]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy question</span>
                </>
              )}
            </button>
          </div>
          <p className="text-[18px] leading-relaxed font-medium text-[#202124]">
            “{objection.nextQuestion}”
          </p>
        </section>

        {/* 6. Do Not Promise Guardrail */}
        <section
          id="do-not-promise"
          className="scroll-mt-24 p-6 rounded-lg bg-[#FEF7E0] border border-[#F9AB00]/50 space-y-2.5"
        >
          <div className="flex items-center gap-2 text-[#B06000]">
            <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 className="text-base font-semibold">Do not promise — compliance guardrail</h2>
          </div>
          <p className="text-[16px] leading-[1.7] text-[#3C4043]">{objection.doNotPromise}</p>
        </section>

        {/* Practice Status Bar (visible on mobile/tablet where right rail hides) */}
        <section className="xl:hidden p-4.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-[#5F6368]">
            Your readiness on {objection.code}:
          </span>
          <div className="flex items-center gap-1.5">
            {(
              [
                ['unpracticed', 'Unpracticed'],
                ['needs-review', 'Needs review'],
                ['mastered', 'Mastered'],
              ] as [PracticeStatus, string][]
            ).map(([status, label]) => (
              <button
                key={status}
                type="button"
                onClick={() => onSetPracticeStatus(objection.number, status)}
                className={`px-3.5 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                  practiceStatus === status
                    ? 'bg-[#1A73E8] text-white'
                    : 'bg-white border border-[#DADCE0] text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Previous / Next Navigation (Google Search Central Doc Footer) */}
        <nav
          aria-label="Previous and next objection"
          className="pt-6 border-t border-[#DADCE0] grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {prev ? (
            <button
              type="button"
              onClick={() => onSelectQuestion(prev.number)}
              className="text-left p-4.5 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] transition-colors group"
            >
              <span className="inline-flex items-center gap-1.5 text-sm text-[#5F6368]">
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous ({prev.code})</span>
              </span>
              <p className="mt-1.5 text-[15.5px] font-medium text-[#202124] group-hover:text-[#1A73E8] line-clamp-2">
                {prev.question}
              </p>
            </button>
          ) : (
            <div />
          )}

          {next ? (
            <button
              type="button"
              onClick={() => onSelectQuestion(next.number)}
              className="text-left sm:text-right p-4.5 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] transition-colors group"
            >
              <span className="inline-flex items-center sm:justify-end gap-1.5 text-sm text-[#5F6368]">
                <span>Next ({next.code})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
              <p className="mt-1.5 text-[15.5px] font-medium text-[#202124] group-hover:text-[#1A73E8] line-clamp-2">
                {next.question}
              </p>
            </button>
          ) : (
            <div />
          )}
        </nav>

        {/* Related in same category */}
        <section className="pt-4 space-y-3.5">
          <h2 className="text-[19px] font-semibold text-[#202124]">
            More in {category?.title}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {relatedQuestions.map((rel) => (
              <li key={rel.number}>
                <button
                  type="button"
                  onClick={() => onSelectQuestion(rel.number)}
                  className="w-full h-full text-left p-4 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors"
                >
                  <span className="font-mono text-sm font-medium text-[#1A73E8] tabular-nums">
                    {rel.code}
                  </span>
                  <p className="mt-1 text-[15.5px] text-[#202124] line-clamp-2">{rel.question}</p>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </article>

      {/* Right Rail: On this page TOC & Readiness status (Google Search Central pattern) */}
      <aside
        aria-label="On this page"
        className="hidden xl:block w-[230px] shrink-0 sticky top-24 space-y-6"
      >
        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#202124]">On this page</p>
          <ul className="space-y-2 border-l border-[#DADCE0] pl-3.5">
            {TOC_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="block text-sm text-[#5F6368] hover:text-[#1A73E8] py-0.5 transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-[#DADCE0] space-y-3">
          <p className="text-sm font-semibold text-[#202124]">Readiness tracker</p>
          <div className="flex flex-col gap-1.5">
            {(
              [
                ['unpracticed', 'Unpracticed'],
                ['needs-review', 'Needs review'],
                ['mastered', 'Mastered'],
              ] as [PracticeStatus, string][]
            ).map(([status, label]) => {
              const active = practiceStatus === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onSetPracticeStatus(objection.number, status)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? status === 'mastered'
                        ? 'bg-[#E6F4EA] text-[#137333]'
                        : status === 'needs-review'
                        ? 'bg-[#FEF7E0] text-[#B06000]'
                        : 'bg-[#E8F0FE] text-[#1A73E8]'
                      : 'text-[#5F6368] hover:bg-[#F1F3F4]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
