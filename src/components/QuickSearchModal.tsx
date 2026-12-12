import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES, QUICK_SEARCH_SUGGESTIONS } from '../data/playbookReference';
import { filterObjections } from '../utils/playbookLogic';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectQuestion: (questionNumber: number) => void;
  onViewAllResults: (query: string) => void;
}

export function QuickSearchModal({
  open,
  onClose,
  onSelectQuestion,
  onViewAllResults,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    if (!query.trim()) {
      return OBJECTIONS.slice(0, 8);
    }
    return filterObjections(OBJECTIONS, { query }).slice(0, 10);
  }, [query]);

  useEffect(() => {
    if (open) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      onSelectQuestion(results[activeIndex].number);
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search playbook"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] sm:pt-[10vh] px-4"
    >
      <div
        className="fixed inset-0 bg-[#202124]/45"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        onKeyDown={handleKeyDown}
        className="relative z-10 w-full max-w-2xl bg-white rounded-lg border border-[#DADCE0] shadow-2xl overflow-hidden flex flex-col max-h-[78vh]"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 h-15 border-b border-[#DADCE0]">
          <Search className="w-5 h-5 text-[#1A73E8] shrink-0" aria-hidden="true" />
          <label htmlFor="modal-quick-search" className="sr-only">
            Search all 50 objections
          </label>
          <input
            ref={inputRef}
            id="modal-quick-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a prospect objection, keyword, or question number (e.g., Q18, GST, WhatsApp)..."
            className="flex-1 bg-transparent text-base text-[#202124] placeholder:text-[#5F6368] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#5F6368] hover:bg-[#F1F3F4]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Quick suggestions when empty */}
        {!query.trim() && (
          <div className="px-4 py-3 bg-[#F8F9FA] border-b border-[#E8EAED] flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[#5F6368] mr-1">Quick jump:</span>
            {QUICK_SEARCH_SUGGESTIONS.slice(0, 6).map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="px-2.5 py-1 rounded bg-white border border-[#DADCE0] hover:border-[#1A73E8] text-[#3C4043] hover:text-[#1A73E8] text-[13.5px]"
              >
                {term}
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        <div className="flex-1 overflow-y-auto doc-scroll">
          {results.length > 0 ? (
            <ul className="divide-y divide-[#E8EAED]">
              {results.map((item, idx) => {
                const cat = CATEGORIES.find((c) => c.id === item.categoryId);
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.number}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectQuestion(item.number);
                        onClose();
                      }}
                      className={`w-full text-left px-4 py-4 transition-colors flex items-start gap-3 ${
                        isSelected ? 'bg-[#E8F0FE]' : 'hover:bg-[#F8F9FA]'
                      }`}
                    >
                      <span className="font-mono text-sm font-semibold text-[#1A73E8] tabular-nums pt-0.5 shrink-0">
                        {item.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[15.5px] font-medium text-[#202124]">{item.question}</p>
                        <p className="text-sm text-[#5F6368] mt-0.5 line-clamp-1">
                          {cat?.title} · {item.directAnswer}
                        </p>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 mt-1 ${
                          isSelected ? 'text-[#1A73E8]' : 'text-transparent'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-8 text-center text-[15.5px] text-[#5F6368]">
              No scripts matched “{query.trim()}”. Try searching for pricing, GST, renewals, SEO,
              WhatsApp, or ownership.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-[#F8F9FA] border-t border-[#DADCE0] flex items-center justify-between text-[13.5px] text-[#5F6368]">
          <span>Use ↑ ↓ to navigate · Enter to open · Esc to close</span>
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                onViewAllResults(query);
                onClose();
              }}
              className="text-[#1A73E8] font-medium hover:underline"
            >
              Open in full directory
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
