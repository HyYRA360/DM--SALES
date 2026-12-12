import { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { OBJECTIONS } from '../data/objections';
import { CATEGORIES } from '../data/playbookReference';
import type { AppView, CategoryId, PracticeStatus } from '../types/playbook';

interface SidebarNavProps {
  activeView: AppView;
  activeOfferAnchor: string;
  selectedCategoryId: CategoryId | 'all';
  selectedQuestionNumber: number | null;
  practiceStatus: Record<number, PracticeStatus>;
  masteredCount: number;
  bookmarksCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigateView: (view: AppView, anchorId?: string) => void;
  onSelectCategory: (categoryId: CategoryId | 'all') => void;
  onSelectQuestion: (questionNumber: number) => void;
}

export function SidebarNav({
  activeView,
  activeOfferAnchor,
  selectedCategoryId,
  selectedQuestionNumber,
  practiceStatus,
  masteredCount,
  bookmarksCount,
  mobileOpen,
  onCloseMobile,
  onNavigateView,
  onSelectCategory,
  onSelectQuestion,
}: SidebarNavProps) {
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'pricing-skepticism': true,
  });

  const toggleCategory = (id: string) => {
    setExpandedCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLinkAction = (fn: () => void) => {
    fn();
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white">
      <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-[#DADCE0]">
        <span className="font-[var(--font-display)] text-base font-semibold text-[#202124]">
          Playbook Navigation
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation drawer"
          className="inline-flex items-center justify-center w-10 h-10 rounded-md text-[#5F6368] hover:bg-[#F1F3F4]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label="Playbook documentation sidebar"
        className="flex-1 overflow-y-auto doc-scroll px-3 py-5 space-y-6"
      >
        {/* Mobile top-level shortcuts */}
        <div className="md:hidden pb-4 border-b border-[#DADCE0] space-y-1">
          <p className="px-3 pb-1 text-[13px] font-semibold text-[#5F6368]">Sections</p>
          {(
            [
              ['overview', 'Overview'],
              ['objections', 'All 50 Objections'],
              ['offer', 'Offer & Rules'],
              ['roleplay', 'Roleplay Practice'],
              ['sales-academy', 'Sales Skills Academy'],
              ['ai-coach', 'AI Sales Coach'],
            ] as [AppView, string][]
          ).map(([view, label]) => {
            const active =
              activeView === view || (view === 'objections' && activeView === 'article');
            return (
              <button
                key={view}
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView(view))}
                className={`w-full text-left px-3 py-2.5 rounded-r-full text-[15px] transition-colors ${
                  active
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Section 1: Playbook Foundations */}
        <div>
          <p className="px-3 mb-2 text-[13px] font-semibold text-[#5F6368] tracking-wide">
            Playbook foundations
          </p>
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('overview'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'overview'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                Playbook overview
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('offer', 'offer-pillars'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'offer' && activeOfferAnchor === 'offer-pillars'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                ₹10,000 offer & valuation
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() =>
                  handleLinkAction(() => onNavigateView('offer', 'commercial-checklist'))
                }
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'offer' && activeOfferAnchor === 'commercial-checklist'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                Commercial checklist (11)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('offer', 'never-promise'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'offer' && activeOfferAnchor === 'never-promise'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                Never-promise guardrails
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('offer', 'simple-close'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'offer' && activeOfferAnchor === 'simple-close'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                Simple close script
              </button>
            </li>
          </ul>
        </div>

        {/* Section 2: 50 Objections by Category */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <p className="text-[13px] font-semibold text-[#5F6368] tracking-wide">
              50 objection scripts
            </p>
            <button
              type="button"
              onClick={() => handleLinkAction(() => onSelectCategory('all'))}
              className="text-[13.5px] text-[#1A73E8] font-medium hover:underline"
            >
              View all
            </button>
          </div>

          <ul className="space-y-1">
            {CATEGORIES.map((category) => {
              const isExpanded =
                expandedCategories[category.id] ||
                (activeView === 'article' &&
                  selectedQuestionNumber !== null &&
                  OBJECTIONS.find((o) => o.number === selectedQuestionNumber)?.categoryId ===
                    category.id);

              const isCategorySelected =
                activeView === 'objections' && selectedCategoryId === category.id;

              const categoryQuestions = OBJECTIONS.filter((o) => o.categoryId === category.id);

              return (
                <li key={category.id}>
                  <div className="flex items-center">
                    <button
                      type="button"
                      onClick={() => toggleCategory(category.id)}
                      aria-expanded={isExpanded}
                      aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${category.title}`}
                      className="inline-flex items-center justify-center w-8 h-9 rounded text-[#5F6368] hover:bg-[#F1F3F4] shrink-0"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLinkAction(() => onSelectCategory(category.id))}
                      className={`flex-1 min-w-0 text-left px-2 py-2 rounded-r-full text-[15px] flex items-center justify-between gap-2 transition-colors ${
                        isCategorySelected
                          ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                          : 'text-[#202124] hover:bg-[#F1F3F4]'
                      }`}
                    >
                      <span className="truncate">{category.title}</span>
                      <span className="text-[13px] font-mono tabular-nums text-[#5F6368] shrink-0">
                        {category.count}
                      </span>
                    </button>
                  </div>

                  {isExpanded && (
                    <ul className="mt-1 ml-5 pl-2 border-l border-[#E8EAED] space-y-0.5">
                      {categoryQuestions.map((item) => {
                        const isCurrent =
                          activeView === 'article' && selectedQuestionNumber === item.number;
                        const status = practiceStatus[item.number];
                        return (
                          <li key={item.number}>
                            <button
                              type="button"
                              onClick={() =>
                                handleLinkAction(() => onSelectQuestion(item.number))
                              }
                              aria-current={isCurrent ? 'page' : undefined}
                              className={`w-full text-left px-2.5 py-2 rounded-r-full text-[14px] leading-snug flex items-start gap-2 transition-colors ${
                                isCurrent
                                  ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                                  : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4]'
                              }`}
                            >
                              <span className="font-mono text-[12.5px] tabular-nums shrink-0 mt-0.5">
                                {item.code}
                              </span>
                              <span className="line-clamp-1 flex-1">{item.question}</span>
                              {status === 'mastered' && (
                                <span
                                  aria-label="Mastered"
                                  className="text-xs text-[#137333] font-semibold shrink-0"
                                >
                                  ✓
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        {/* Section 3: Training & Progress */}
        <div className="pt-3 border-t border-[#DADCE0]">
          <p className="px-3 mb-2 text-[13px] font-semibold text-[#5F6368] tracking-wide">
            Skill building
          </p>
          <ul className="space-y-0.5">
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('roleplay'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'roleplay'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                Roleplay practice studio
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('sales-academy'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'sales-academy'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                Sales Skills &amp; Legends
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => handleLinkAction(() => onNavigateView('ai-coach'))}
                className={`w-full text-left px-3 py-2 rounded-r-full text-[15px] transition-colors ${
                  activeView === 'ai-coach'
                    ? 'bg-[#E8F0FE] text-[#1A73E8] font-medium'
                    : 'text-[#3C4043] hover:bg-[#F1F3F4]'
                }`}
              >
                AI Sales Coach &amp; Tools
              </button>
            </li>
          </ul>
          <div className="px-3 pt-3 text-[13.5px] text-[#5F6368] flex items-center gap-2 tabular-nums">
            <span>{masteredCount}/50 mastered</span>
            <span aria-hidden="true">·</span>
            <span>{bookmarksCount} saved</span>
          </div>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop persistent left rail */}
      <aside className="hidden lg:block w-[300px] shrink-0 border-r border-[#DADCE0] bg-white sticky top-16 h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#202124]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[320px] max-w-[88vw] h-full bg-white shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
