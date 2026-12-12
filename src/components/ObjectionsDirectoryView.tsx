import { useMemo, useState } from 'react';
import { Bookmark, Check, Copy, Loader2, Search, Sparkles, X } from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES, QUICK_SEARCH_SUGGESTIONS } from '../data/playbookReference';
import { smartMatchObjections } from '../services/aiApi';
import type { CategoryId, PracticeStatus, SmartMatchItem } from '../types/playbook';
import { filterObjections } from '../utils/playbookLogic';

interface ObjectionsDirectoryViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  selectedCategoryId: CategoryId | 'all';
  onSelectCategory: (id: CategoryId | 'all') => void;
  bookmarks: number[];
  practiceStatus: Record<number, PracticeStatus>;
  onToggleBookmark: (questionNumber: number) => void;
  onSelectQuestion: (questionNumber: number) => void;
  onNavigateOverview: () => void;
}

export function ObjectionsDirectoryView({
  query,
  onQueryChange,
  selectedCategoryId,
  onSelectCategory,
  bookmarks,
  practiceStatus,
  onToggleBookmark,
  onSelectQuestion,
  onNavigateOverview,
}: ObjectionsDirectoryViewProps) {
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [practiceFilter, setPracticeFilter] = useState<
    'all' | 'unpracticed' | 'needs-review' | 'mastered'
  >('all');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [semanticMatches, setSemanticMatches] = useState<SmartMatchItem[] | null>(null);
  const [semanticLoading, setSemanticLoading] = useState(false);
  const [semanticError, setSemanticError] = useState<string | null>(null);

  const handleSmartSearch = async () => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSemanticError('Type a clinic doubt or phrase first to run semantic matching.');
      return;
    }
    setSemanticError(null);
    setSemanticLoading(true);
    try {
      const results = await smartMatchObjections({ query: trimmed, topK: 5 });
      setSemanticMatches(results);
    } catch (err) {
      setSemanticError(err instanceof Error ? err.message : 'Semantic match failed.');
    } finally {
      setSemanticLoading(false);
    }
  };

  const activeCategory =
    selectedCategoryId === 'all'
      ? null
      : CATEGORIES.find((c) => c.id === selectedCategoryId) ?? null;

  const filtered = useMemo(() => {
    return filterObjections(OBJECTIONS, {
      query,
      categoryId: selectedCategoryId,
      bookmarks,
      onlyBookmarked,
      practiceStatus,
      practiceFilter,
    });
  }, [query, selectedCategoryId, bookmarks, onlyBookmarked, practiceStatus, practiceFilter]);

  const handleCopyDirect = async (questionNumber: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(questionNumber);
      setTimeout(() => setCopiedId((prev) => (prev === questionNumber ? null : prev)), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const resetFilters = () => {
    onQueryChange('');
    onSelectCategory('all');
    setOnlyBookmarked(false);
    setPracticeFilter('all');
  };

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedCategoryId !== 'all' ||
    onlyBookmarked ||
    practiceFilter !== 'all';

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
        <button
          type="button"
          onClick={() => onSelectCategory('all')}
          className={
            activeCategory
              ? 'hover:text-[#1A73E8] hover:underline'
              : 'text-[#202124] font-medium'
          }
        >
          Objections
        </button>
        {activeCategory && (
          <>
            <span aria-hidden="true">/</span>
            <span className="text-[#202124] font-medium">{activeCategory.title}</span>
          </>
        )}
      </nav>

      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight text-[#202124]">
          {activeCategory ? activeCategory.title : 'All 50 Customer Objections'}
        </h1>
        <p className="text-base sm:text-[17px] text-[#5F6368] max-w-3xl leading-relaxed">
          {activeCategory
            ? activeCategory.summary
            : 'Filter by category, search any clinic question or keyword, copy the direct answer mid-call, or open the full response script.'}
        </p>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="space-y-3.5 pt-1">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="directory-search-input" className="sr-only">
              Filter objections by keyword or question number
            </label>
            <Search
              className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="directory-search-input"
              type="search"
              value={query}
              onChange={(e) => {
                onQueryChange(e.target.value);
                if (semanticMatches) setSemanticMatches(null);
                if (semanticError) setSemanticError(null);
              }}
              placeholder="Filter by keyword, phrase, or question number (e.g., Q03, GST, WhatsApp)..."
              className="w-full h-12 pl-10 pr-9 rounded-md bg-white border border-[#DADCE0] text-[15.5px] text-[#202124] placeholder:text-[#5F6368] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  onQueryChange('');
                  setSemanticMatches(null);
                  setSemanticError(null);
                }}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded text-[#5F6368] hover:bg-[#F1F3F4]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSmartSearch}
              disabled={semanticLoading || !query.trim()}
              className="h-12 px-4 rounded-md border border-[#1A73E8] bg-[#E8F0FE] hover:bg-[#D2E3FC] disabled:opacity-50 text-[#1A73E8] text-[14.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              {semanticLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Matching...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Smart Match</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              aria-pressed={onlyBookmarked}
              className={`h-12 px-4 rounded-md border text-[14.5px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                onlyBookmarked
                  ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1A73E8]'
                  : 'bg-white border-[#DADCE0] text-[#3C4043] hover:bg-[#F8F9FA]'
              }`}
            >
              <Bookmark className="w-4 h-4" aria-hidden="true" />
              <span>Saved ({bookmarks.length})</span>
            </button>

            <label htmlFor="practice-status-filter" className="sr-only">
              Filter by practice status
            </label>
            <select
              id="practice-status-filter"
              value={practiceFilter}
              onChange={(e) =>
                setPracticeFilter(
                  e.target.value as 'all' | 'unpracticed' | 'needs-review' | 'mastered'
                )
              }
              className="h-12 px-3.5 rounded-md border border-[#DADCE0] bg-white text-[14.5px] text-[#3C4043] focus:border-[#1A73E8] focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="unpracticed">Unpracticed</option>
              <option value="needs-review">Needs review</option>
              <option value="mastered">Mastered</option>
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter objections by category"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === 'all'}
            onClick={() => onSelectCategory('all')}
            className={`px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategoryId === 'all'
                ? 'bg-[#E8F0FE] text-[#1A73E8]'
                : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4]'
            }`}
          >
            All (50)
          </button>
          {CATEGORIES.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#E8F0FE] text-[#1A73E8]'
                    : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4]'
                }`}
              >
                {cat.shortTitle} ({cat.count})
              </button>
            );
          })}
        </div>

        {/* Result Count Line */}
        <div className="flex items-center justify-between text-sm text-[#5F6368] pt-1 border-b border-[#E8EAED] pb-3">
          <span className="tabular-nums">
            Showing <strong className="font-semibold text-[#202124]">{filtered.length}</strong> of
            50 objection scripts
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[#1A73E8] font-medium hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {semanticError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-md bg-[#FCE8E6] border border-[#C5221F]/30 text-sm text-[#C5221F]"
        >
          {semanticError}
        </div>
      )}

      {semanticMatches && semanticMatches.length > 0 && (
        <div className="rounded-lg border border-[#D2E3FC] bg-[#F8FAFF] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#D2E3FC] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#174EA6]">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Top semantic matches for “{query.trim()}”</span>
            </div>
            <button
              type="button"
              onClick={() => setSemanticMatches(null)}
              className="text-sm text-[#5F6368] hover:text-[#202124]"
            >
              Close
            </button>
          </div>
          <ul className="divide-y divide-[#D2E3FC]/70">
            {semanticMatches.map((match) => (
              <li
                key={match.questionNumber}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/80 hover:bg-white transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-xs text-[#5F6368] tabular-nums">
                    <span className="font-mono font-semibold text-[#1A73E8]">{match.code}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#137333]">
                      {match.matchPercent}% match
                    </span>
                  </div>
                  <p className="text-[16.5px] font-semibold text-[#202124]">{match.question}</p>
                  <p className="text-sm text-[#5F6368] line-clamp-1">{match.directAnswer}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectQuestion(match.questionNumber)}
                  className="px-4 py-2 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap shrink-0"
                >
                  Read script
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Results List */}
      {filtered.length > 0 ? (
        <ul className="divide-y divide-[#DADCE0] border border-[#DADCE0] rounded-lg bg-white overflow-hidden">
          {filtered.map((item) => {
            const cat = CATEGORIES.find((c) => c.id === item.categoryId);
            const isBookmarked = bookmarks.includes(item.number);
            const status = practiceStatus[item.number] ?? 'unpracticed';
            const isCopied = copiedId === item.number;

            return (
              <li
                key={item.number}
                className="p-5 sm:p-6 hover:bg-[#F8F9FA] transition-colors flex flex-col sm:flex-row sm:items-start gap-4"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[13.5px] text-[#5F6368]">
                    <span className="font-mono font-semibold text-[#1A73E8] tabular-nums">
                      {item.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{cat?.title}</span>
                    {status === 'mastered' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#137333] font-medium">Mastered</span>
                      </>
                    )}
                    {status === 'needs-review' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B06000] font-medium">Needs review</span>
                      </>
                    )}
                    {isBookmarked && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#1A73E8] font-medium">Saved</span>
                      </>
                    )}
                  </div>

                  <h2 className="text-[18px] sm:text-[19px] font-semibold text-[#202124] leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectQuestion(item.number)}
                      className="text-left hover:text-[#1A73E8] transition-colors focus-visible:outline-2 focus-visible:outline-[#1A73E8] rounded"
                    >
                      {item.question}
                    </button>
                  </h2>

                  <p className="text-[15.5px] text-[#5F6368] leading-relaxed line-clamp-2">
                    {item.directAnswer}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectQuestion(item.number)}
                    className="px-4 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium whitespace-nowrap transition-colors"
                  >
                    Read script
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyDirect(item.number, item.directAnswer)}
                      aria-label={`Copy direct answer for ${item.code}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#DADCE0] bg-white hover:bg-[#F1F3F4] text-[13.5px] text-[#3C4043] whitespace-nowrap transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-4 h-4 text-[#137333]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#5F6368]" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(item.number)}
                      aria-label={
                        isBookmarked
                          ? `Remove bookmark for ${item.code}`
                          : `Bookmark ${item.code}`
                      }
                      aria-pressed={isBookmarked}
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-md border transition-colors ${
                        isBookmarked
                          ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1A73E8]'
                          : 'bg-white border-[#DADCE0] text-[#5F6368] hover:bg-[#F1F3F4]'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="p-10 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] text-center space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold text-[#202124]">
              No matching objection scripts found
            </h2>
            <p className="text-[15.5px] text-[#5F6368]">
              Try a broader term or reset your active filters to view all 50 questions.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {QUICK_SEARCH_SUGGESTIONS.slice(0, 5).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  onSelectCategory('all');
                  setOnlyBookmarked(false);
                  setPracticeFilter('all');
                  onQueryChange(term);
                }}
                className="px-3.5 py-2 rounded-md bg-white border border-[#DADCE0] hover:border-[#1A73E8] text-sm text-[#202124]"
              >
                Try “{term}”
              </button>
            ))}
          </div>
          <div>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4.5 py-2.5 rounded-md bg-[#1A73E8] hover:bg-[#1557B0] text-white text-[15px] font-medium"
            >
              Show all 50 objections
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
