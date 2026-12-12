import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Copy, Check, GraduationCap, Search, ShieldAlert, Mic, Sparkles } from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import {
  CATEGORIES,
  HOW_TO_USE_STEPS,
  OFFER_SUMMARY,
  QUICK_SEARCH_SUGGESTIONS,
  SALES_PRINCIPLES,
  SIMPLE_CLOSE_SCRIPT,
} from '../data/playbookReference';
import type { AppView, CategoryId, ObjectionScript } from '../types/playbook';
import { filterObjections, formatINR } from '../utils/playbookLogic';

interface OverviewViewProps {
  recentViewed: number[];
  masteredCount: number;
  confirmedCommercialCount: number;
  onSelectCategory: (categoryId: CategoryId | 'all') => void;
  onSelectQuestion: (questionNumber: number) => void;
  onNavigateView: (view: AppView, anchorId?: string) => void;
  onSearchAll: (query: string) => void;
}

export function OverviewView({
  recentViewed,
  masteredCount,
  confirmedCommercialCount,
  onSelectCategory,
  onSelectQuestion,
  onNavigateView,
  onSearchAll,
}: OverviewViewProps) {
  const [heroQuery, setHeroQuery] = useState('');
  const [copiedClose, setCopiedClose] = useState(false);

  const instantMatches = useMemo(() => {
    if (!heroQuery.trim()) return [];
    return filterObjections(OBJECTIONS, { query: heroQuery }).slice(0, 6);
  }, [heroQuery]);

  const recentObjects = useMemo(() => {
    return recentViewed
      .map((num) => OBJECTIONS.find((o) => o.number === num))
      .filter((o): o is ObjectionScript => Boolean(o))
      .slice(0, 4);
  }, [recentViewed]);

  const handleCopyClose = async () => {
    try {
      await navigator.clipboard.writeText(SIMPLE_CLOSE_SCRIPT.quote);
      setCopiedClose(true);
      setTimeout(() => setCopiedClose(false), 1800);
    } catch {
      setCopiedClose(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchAll(heroQuery);
  };

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12">
      {/* Search Central Hero */}
      <section className="space-y-6">
        <div className="space-y-3.5 max-w-3xl">
          <p className="text-sm font-medium text-[#1A73E8]">
            Dental Monkey Sales Central · 100x Foundation Campaign
          </p>
          <h1 className="text-[34px] sm:text-[44px] leading-[1.15] font-semibold tracking-tight text-[#202124]">
            50-Objection Sales Playbook for Dental Clinic Websites
          </h1>
          <p className="text-[17px] sm:text-[18.5px] leading-relaxed text-[#5F6368]">
            {OFFER_SUMMARY.positioningNote} Search any prospect objection mid-call, review verified
            package facts, or drill live responses in Roleplay mode.
          </p>
        </div>

        {/* Prominent Instant Search Bar */}
        <div className="relative max-w-2xl">
          <form onSubmit={handleSearchSubmit} className="relative">
            <label htmlFor="overview-playbook-search" className="sr-only">
              Search 50 dental website objections and answers
            </label>
            <Search
              className="w-5 h-5 text-[#5F6368] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="overview-playbook-search"
              type="search"
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search objections, keywords, or Q01–Q50..."
              className="w-full h-14 pl-12 pr-28 rounded-lg bg-[#F8F9FA] border border-[#DADCE0] text-[16px] text-[#202124] placeholder:text-[#5F6368] focus:bg-white focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20 transition-all"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[15px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#1A73E8]"
            >
              Search
            </button>
          </form>

          {/* Instant Search Dropdown */}
          {heroQuery.trim().length > 0 && (
            <div
              role="region"
              aria-label="Instant search matches"
              className="mt-2 bg-white border border-[#DADCE0] rounded-lg shadow-lg overflow-hidden"
            >
              {instantMatches.length > 0 ? (
                <>
                  <ul className="divide-y divide-[#E8EAED]">
                    {instantMatches.map((item) => {
                      const cat = CATEGORIES.find((c) => c.id === item.categoryId);
                      return (
                        <li key={item.number}>
                          <button
                            type="button"
                            onClick={() => onSelectQuestion(item.number)}
                            className="w-full text-left px-4 py-3.5 hover:bg-[#F8F9FA] transition-colors flex items-start gap-3"
                          >
                            <span className="font-mono text-sm font-medium text-[#1A73E8] tabular-nums pt-0.5 shrink-0">
                              {item.code}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-[15.5px] font-medium text-[#202124] line-clamp-1">
                                {item.question}
                              </p>
                              <p className="text-sm text-[#5F6368] mt-0.5 line-clamp-1">
                                {cat?.title} · {item.directAnswer}
                              </p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="px-4 py-3 bg-[#F8F9FA] border-t border-[#E8EAED] flex items-center justify-between text-sm">
                    <span className="text-[#5F6368]">
                      Showing top matches for “{heroQuery.trim()}”
                    </span>
                    <button
                      type="button"
                      onClick={() => onSearchAll(heroQuery)}
                      className="text-[#1A73E8] font-medium hover:underline"
                    >
                      View all results
                    </button>
                  </div>
                </>
              ) : (
                <div className="px-4 py-5 text-[15px] text-[#5F6368] flex items-center justify-between">
                  <span>No objection matched “{heroQuery.trim()}”.</span>
                  <button
                    type="button"
                    onClick={() => setHeroQuery('')}
                    className="text-[#1A73E8] font-medium hover:underline"
                  >
                    Clear search
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Quick-search topic buttons */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2 text-sm text-[#5F6368]">
            <span>Common call lookups:</span>
            {QUICK_SEARCH_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setHeroQuery(term)}
                className="px-3 py-1.5 rounded-md bg-[#F8F9FA] hover:bg-[#E8F0FE] text-[#3C4043] hover:text-[#1A73E8] border border-[#DADCE0] transition-colors whitespace-nowrap text-[13.5px]"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Column Offer Snapshot Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DADCE0] border border-[#DADCE0] rounded-lg overflow-hidden">
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Campaign price</p>
            <p className="mt-1.5 font-mono text-[26px] sm:text-[28px] font-semibold text-[#202124] tabular-nums">
              {formatINR(OFFER_SUMMARY.campaignPrice)}
            </p>
            <p className="mt-1 text-[13.5px] text-[#5F6368]">100x Foundation offer</p>
          </div>
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Stated package value</p>
            <p className="mt-1.5 font-mono text-[26px] sm:text-[28px] font-semibold text-[#202124] tabular-nums">
              {formatINR(OFFER_SUMMARY.statedValuation)}
            </p>
            <p className="mt-1 text-[13.5px] text-[#5F6368]">
              {formatINR(OFFER_SUMMARY.statedSaving)} stated saving
            </p>
          </div>
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Defined scope</p>
            <p className="mt-1.5 font-mono text-[26px] sm:text-[28px] font-semibold text-[#202124] tabular-nums">
              {OFFER_SUMMARY.corePagesCount} pages
            </p>
            <p className="mt-1 text-[13.5px] text-[#5F6368]">Plus 3 blogs & Year 1 support</p>
          </div>
          <div className="p-5 bg-[#F8F9FA]">
            <p className="text-sm text-[#5F6368]">Launch sequence</p>
            <p className="mt-1.5 font-mono text-[26px] sm:text-[28px] font-semibold text-[#202124] tabular-nums">
              {OFFER_SUMMARY.launchDays} days
            </p>
            <p className="mt-1 text-[13.5px] text-[#5F6368]">Discovery to admin handover</p>
          </div>
        </div>
      </section>

      {/* Recently Viewed (if user has visited questions) */}
      {recentObjects.length > 0 && (
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#202124]">Continue reading</h2>
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className="text-[15px] font-medium text-[#1A73E8] hover:underline"
            >
              Browse all 50
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {recentObjects.map((item) => (
              <button
                key={item.number}
                type="button"
                onClick={() => onSelectQuestion(item.number)}
                className="text-left p-4.5 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors"
              >
                <p className="text-[13.5px] text-[#1A73E8] font-mono font-medium tabular-nums">
                  {item.code}
                </p>
                <p className="mt-1 text-base font-medium text-[#202124] line-clamp-2">
                  {item.question}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Browse by Objection Category (Search Central 3x2 Topic Grid) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-[24px] sm:text-[26px] font-semibold text-[#202124]">
              Browse by objection category
            </h2>
            <p className="mt-1 text-base text-[#5F6368]">
              All 50 customer questions grouped into six structured playbook sections.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1A73E8] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Open full 50-question index</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {CATEGORIES.map((category) => {
            const sampleQs = OBJECTIONS.filter((o) => o.categoryId === category.id).slice(0, 2);
            return (
              <article
                key={category.id}
                className="flex flex-col justify-between p-5 sm:p-6 rounded-lg border border-[#DADCE0] hover:border-[#1A73E8] bg-white transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 text-[13.5px] text-[#5F6368] tabular-nums">
                    <span>Section {category.index}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{category.rangeLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{category.count} scripts</span>
                  </div>
                  <h3 className="mt-2 text-[19px] font-semibold text-[#202124]">
                    {category.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#5F6368]">
                    {category.summary}
                  </p>

                  <ul className="mt-4 pt-3.5 border-t border-[#E8EAED] space-y-2.5">
                    {sampleQs.map((q) => (
                      <li key={q.number}>
                        <button
                          type="button"
                          onClick={() => onSelectQuestion(q.number)}
                          className="w-full text-left text-sm text-[#1A73E8] hover:underline leading-snug line-clamp-1"
                        >
                          {q.code}. {q.question}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#E8EAED]">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[#1A73E8] hover:text-[#1557B0] whitespace-nowrap"
                  >
                    <span>Explore {category.shortTitle}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* AI Sales Coach Callout */}
      <section className="p-6 rounded-lg border border-[#D2E3FC] bg-[#F8FAFF] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#174EA6]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>AI Call Assistant · Voice Transcription · Semantic Match · Reply Grader</span>
          </div>
          <h2 className="text-xl sm:text-[22px] font-semibold text-[#202124]">
            AI Sales Coach &amp; Live Objection Assistant
          </h2>
          <p className="text-[15.5px] text-[#3C4043] leading-relaxed">
            Record or upload a clinic call clip to transcribe it, match messy doctor doubts or
            WhatsApp screenshots to the exact playbook scripts, chat with a grounded Sales Coach,
            and score your replies against Dental Monkey’s compliance guardrails.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onNavigateView('ai-coach')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[15.5px] font-medium transition-colors whitespace-nowrap"
          >
            <span>Open AI Sales Coach</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Essential Team Tools Strip (Roleplay + Sales Skills Academy + Offer/Commercial Checklist) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="p-6 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-[#1A73E8]">
              <Mic className="w-4 h-4" aria-hidden="true" />
              <span>Interactive training · {masteredCount}/50 mastered</span>
            </div>
            <h2 className="text-xl font-semibold text-[#202124]">Roleplay Practice Studio</h2>
            <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
              Practice answering real dental clinic objections under a 30-second call timer,
              self-check against the playbook rubric, and drill “Do Not Promise” compliance rules.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigateView('roleplay')}
              className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[15px] font-medium transition-colors whitespace-nowrap"
            >
              <span>Start Roleplay Practice</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-[#137333]">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Sales upskilling · 6 tracks · 8 legends</span>
            </div>
            <h2 className="text-xl font-semibold text-[#202124]">
              Sales Skills &amp; Legends Academy
            </h2>
            <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
              Learn cold calling, ethical persuasion, articulation, and proven approaches from Chris
              Voss, SPIN, Sandler, Cialdini, and Challenger—adapted for dental clinics.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigateView('sales-academy')}
              className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-md bg-white hover:bg-[#F1F3F4] text-[#1A73E8] border border-[#DADCE0] text-[15px] font-medium transition-colors whitespace-nowrap"
            >
              <span>Open Sales Skills</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-6 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-medium text-[#B06000]">
              <ShieldAlert className="w-4 h-4" aria-hidden="true" />
              <span>Pre-sale verification · {confirmedCommercialCount}/11 confirmed</span>
            </div>
            <h2 className="text-xl font-semibold text-[#202124]">
              Offer Breakdown & Compliance Guardrails
            </h2>
            <p className="text-[15.5px] text-[#5F6368] leading-relaxed">
              Review the 4-pillar ₹54,551 valuation breakdown, 14-day timeline, 11 commercial items
              requiring Finance/Tech confirmation, and 7 outcomes never to promise.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={() => onNavigateView('offer')}
              className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-md bg-white hover:bg-[#F1F3F4] text-[#1A73E8] border border-[#DADCE0] text-[15px] font-medium transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Open Offer & Rules Reference</span>
            </button>
          </div>
        </div>
      </section>

      {/* How to Use & Sales Principles (2-column clean documentation section) */}
      <section className="pt-8 border-t border-[#DADCE0] grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-4">
          <h2 className="text-[22px] font-semibold text-[#202124]">How to use each answer</h2>
          <ol className="space-y-3.5">
            {HOW_TO_USE_STEPS.map((step, index) => (
              <li
                key={step}
                className="flex items-start gap-3 text-base leading-relaxed text-[#3C4043]"
              >
                <span className="font-mono text-sm font-semibold text-[#1A73E8] tabular-nums pt-0.5 shrink-0">
                  0{index + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="space-y-4">
          <h2 className="text-[22px] font-semibold text-[#202124]">
            The sales principles behind this playbook
          </h2>
          <dl className="space-y-4">
            {SALES_PRINCIPLES.map((principle) => (
              <div key={principle.title} className="text-base leading-relaxed">
                <dt className="font-semibold text-[#202124] inline">{principle.title}: </dt>
                <dd className="text-[#5F6368] inline">{principle.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Simple Close Quick-Copy Callout */}
      <section className="p-6 sm:p-7 rounded-lg border border-[#DADCE0] bg-white space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#5F6368]">Closing script</p>
            <h2 className="text-xl font-semibold text-[#202124]">
              A simple close after the objections are answered
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopyClose}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DADCE0] hover:bg-[#F8F9FA] text-sm font-medium text-[#202124] transition-colors whitespace-nowrap"
          >
            {copiedClose ? (
              <>
                <Check className="w-4 h-4 text-[#137333]" aria-hidden="true" />
                <span>Copied close</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                <span>Copy close script</span>
              </>
            )}
          </button>
        </div>
        <blockquote className="text-[17.5px] leading-[1.7] text-[#202124]">
          {SIMPLE_CLOSE_SCRIPT.quote}
        </blockquote>
        <p className="text-[15px] leading-relaxed text-[#5F6368]">
          <strong className="font-semibold text-[#202124]">Sales discipline:</strong>{' '}
          {SIMPLE_CLOSE_SCRIPT.discipline}
        </p>
      </section>
    </div>
  );
}
