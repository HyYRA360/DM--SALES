/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AICoachView } from './components/AICoachView';
import { ObjectionArticleView } from './components/ObjectionArticleView';
import { ObjectionsDirectoryView } from './components/ObjectionsDirectoryView';
import { OfferReferenceView } from './components/OfferReferenceView';
import { OverviewView } from './components/OverviewView';
import { QuickSearchModal } from './components/QuickSearchModal';
import { RoleplayStudioView } from './components/RoleplayStudioView';
import { SalesAcademyView } from './components/SalesAcademyView';
import { SidebarNav } from './components/SidebarNav';
import { TopBar } from './components/TopBar';
import { OBJECTIONS } from './data/objections';
import type {
  AppView,
  CategoryId,
  CompletedMockTest,
  PersistedPlaybookState,
  PracticeStatus,
} from './types/playbook';
import type { AcademyProgressState } from './types/salesAcademy';
import { parseCompletedMockTests } from './utils/evaluationLogic';
import { calculatePracticeSummary, parsePersistedState } from './utils/playbookLogic';
import { parseAcademyProgress } from './utils/salesAcademyLogic';

const STORAGE_KEY = 'dental-monkey-sales-playbook-v1';
const MOCK_TESTS_STORAGE_KEY = 'dental-monkey-mock-tests-v1';
const ACADEMY_STORAGE_KEY = 'dental-monkey-sales-academy-v1';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [activeOfferAnchor, setActiveOfferAnchor] = useState<string>('offer-pillars');
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | 'all'>('all');
  const [selectedQuestionNumber, setSelectedQuestionNumber] = useState<number>(1);
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [roleplayStartQuestion, setRoleplayStartQuestion] = useState<number | null>(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [persisted, setPersisted] = useState<PersistedPlaybookState>(() => {
    try {
      return parsePersistedState(window.localStorage.getItem(STORAGE_KEY));
    } catch {
      return parsePersistedState(null);
    }
  });

  const [completedMockTests, setCompletedMockTests] = useState<CompletedMockTest[]>(() => {
    try {
      return parseCompletedMockTests(window.localStorage.getItem(MOCK_TESTS_STORAGE_KEY));
    } catch {
      return [];
    }
  });

  const [academyProgress, setAcademyProgress] = useState<AcademyProgressState>(() => {
    try {
      return parseAcademyProgress(window.localStorage.getItem(ACADEMY_STORAGE_KEY));
    } catch {
      return parseAcademyProgress(null);
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MOCK_TESTS_STORAGE_KEY, JSON.stringify(completedMockTests));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedMockTests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACADEMY_STORAGE_KEY, JSON.stringify(academyProgress));
    } catch {
      // Ignore storage quota errors
    }
  }, [academyProgress]);

  // Global keyboard shortcut: '/' or Cmd/Ctrl+K opens Quick Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((open) => !open);
        return;
      }

      if (!isInput && e.key === '/') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const practiceSummary = useMemo(
    () => calculatePracticeSummary(OBJECTIONS.length, persisted.practiceStatus),
    [persisted.practiceStatus]
  );

  const currentObjection = useMemo(
    () => OBJECTIONS.find((o) => o.number === selectedQuestionNumber) ?? OBJECTIONS[0],
    [selectedQuestionNumber]
  );

  const scrollToTopOrAnchor = (anchorId?: string) => {
    if (anchorId) {
      window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleNavigateView = (view: AppView, anchorId?: string) => {
    if (view === 'roleplay') {
      setRoleplayStartQuestion(null);
    }
    if (view === 'offer') {
      setActiveOfferAnchor(anchorId ?? 'offer-pillars');
    }
    setActiveView(view);
    scrollToTopOrAnchor(anchorId);
  };

  const handleSelectCategory = (categoryId: CategoryId | 'all') => {
    setSelectedCategoryId(categoryId);
    setActiveView('objections');
    scrollToTopOrAnchor();
  };

  const handleSelectQuestion = (questionNumber: number) => {
    setSelectedQuestionNumber(questionNumber);
    setActiveView('article');
    setPersisted((prev) => ({
      ...prev,
      recentViewed: [
        questionNumber,
        ...prev.recentViewed.filter((n) => n !== questionNumber),
      ].slice(0, 6),
    }));
    scrollToTopOrAnchor();
  };

  const handleSearchAll = (q: string) => {
    setDirectoryQuery(q);
    setSelectedCategoryId('all');
    setActiveView('objections');
    scrollToTopOrAnchor();
  };

  const handleToggleBookmark = (questionNumber: number) => {
    setPersisted((prev) => {
      const exists = prev.bookmarks.includes(questionNumber);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((n) => n !== questionNumber)
          : [...prev.bookmarks, questionNumber].sort((a, b) => a - b),
      };
    });
  };

  const handleSetPracticeStatus = (questionNumber: number, status: PracticeStatus) => {
    setPersisted((prev) => ({
      ...prev,
      practiceStatus: {
        ...prev.practiceStatus,
        [questionNumber]: status,
      },
    }));
  };

  const handleToggleCommercialConfirm = (id: string) => {
    setPersisted((prev) => {
      const exists = prev.confirmedCommercialIds.includes(id);
      return {
        ...prev,
        confirmedCommercialIds: exists
          ? prev.confirmedCommercialIds.filter((item) => item !== id)
          : [...prev.confirmedCommercialIds, id],
      };
    });
  };

  const handlePracticeSpecificQuestion = (questionNumber: number) => {
    setRoleplayStartQuestion(questionNumber);
    setActiveView('roleplay');
    scrollToTopOrAnchor();
  };

  const handleToggleAcademyLesson = (lessonId: string) => {
    setAcademyProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleToggleAcademyLegend = (legendId: string) => {
    setAcademyProgress((prev) => {
      const exists = prev.studiedLegendIds.includes(legendId);
      return {
        ...prev,
        studiedLegendIds: exists
          ? prev.studiedLegendIds.filter((id) => id !== legendId)
          : [...prev.studiedLegendIds, legendId],
      };
    });
  };

  const handleToggleWarmupItem = (itemId: string) => {
    setAcademyProgress((prev) => {
      const exists = prev.checkedWarmupIds.includes(itemId);
      return {
        ...prev,
        checkedWarmupIds: exists
          ? prev.checkedWarmupIds.filter((id) => id !== itemId)
          : [...prev.checkedWarmupIds, itemId],
      };
    });
  };

  const handleResetWarmup = () => {
    setAcademyProgress((prev) => ({ ...prev, checkedWarmupIds: [] }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124]">
      <TopBar
        activeView={activeView}
        onNavigate={handleNavigateView}
        onOpenSearch={() => setSearchModalOpen(true)}
        onToggleMobileMenu={() => setMobileMenuOpen((v) => !v)}
        mobileMenuOpen={mobileMenuOpen}
      />

      <div className="flex-1 w-full max-w-[1440px] mx-auto flex items-start">
        <SidebarNav
          activeView={activeView}
          activeOfferAnchor={activeOfferAnchor}
          selectedCategoryId={selectedCategoryId}
          selectedQuestionNumber={activeView === 'article' ? selectedQuestionNumber : null}
          practiceStatus={persisted.practiceStatus}
          masteredCount={practiceSummary.mastered}
          bookmarksCount={persisted.bookmarks.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onNavigateView={handleNavigateView}
          onSelectCategory={handleSelectCategory}
          onSelectQuestion={handleSelectQuestion}
        />

        <main className="min-w-0 flex-1 flex flex-col min-h-[calc(100vh-4rem)]">
          <div className="flex-1">
            {activeView === 'overview' && (
              <OverviewView
                recentViewed={persisted.recentViewed}
                masteredCount={practiceSummary.mastered}
                confirmedCommercialCount={persisted.confirmedCommercialIds.length}
                onSelectCategory={handleSelectCategory}
                onSelectQuestion={handleSelectQuestion}
                onNavigateView={handleNavigateView}
                onSearchAll={handleSearchAll}
              />
            )}

            {activeView === 'objections' && (
              <ObjectionsDirectoryView
                query={directoryQuery}
                onQueryChange={setDirectoryQuery}
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={setSelectedCategoryId}
                bookmarks={persisted.bookmarks}
                practiceStatus={persisted.practiceStatus}
                onToggleBookmark={handleToggleBookmark}
                onSelectQuestion={handleSelectQuestion}
                onNavigateOverview={() => handleNavigateView('overview')}
              />
            )}

            {activeView === 'article' && (
              <ObjectionArticleView
                objection={currentObjection}
                isBookmarked={persisted.bookmarks.includes(currentObjection.number)}
                practiceStatus={persisted.practiceStatus[currentObjection.number] ?? 'unpracticed'}
                onToggleBookmark={handleToggleBookmark}
                onSetPracticeStatus={handleSetPracticeStatus}
                onSelectQuestion={handleSelectQuestion}
                onSelectCategory={handleSelectCategory}
                onNavigateOverview={() => handleNavigateView('overview')}
                onPracticeThisQuestion={handlePracticeSpecificQuestion}
              />
            )}

            {activeView === 'offer' && (
              <OfferReferenceView
                confirmedCommercialIds={persisted.confirmedCommercialIds}
                onToggleCommercialConfirm={handleToggleCommercialConfirm}
                onSelectQuestion={handleSelectQuestion}
                onNavigateOverview={() => handleNavigateView('overview')}
              />
            )}

            {activeView === 'roleplay' && (
              <RoleplayStudioView
                practiceStatus={persisted.practiceStatus}
                initialQuestionNumber={roleplayStartQuestion}
                completedMockTests={completedMockTests}
                onSaveCompletedTest={(record) =>
                  setCompletedMockTests((prev) => [record, ...prev].slice(0, 20))
                }
                onClearTestHistory={() => setCompletedMockTests([])}
                onSetPracticeStatus={handleSetPracticeStatus}
                onSelectQuestion={handleSelectQuestion}
                onNavigateOverview={() => handleNavigateView('overview')}
              />
            )}

            {activeView === 'sales-academy' && (
              <SalesAcademyView
                progress={academyProgress}
                onToggleLessonComplete={handleToggleAcademyLesson}
                onToggleLegendStudied={handleToggleAcademyLegend}
                onToggleWarmupItem={handleToggleWarmupItem}
                onResetWarmup={handleResetWarmup}
                onSelectQuestion={handleSelectQuestion}
                onNavigateView={handleNavigateView}
              />
            )}

            {activeView === 'ai-coach' && (
              <AICoachView
                onSelectQuestion={handleSelectQuestion}
                onNavigateOverview={() => handleNavigateView('overview')}
              />
            )}
          </div>

          <footer className="mt-16 border-t border-[#DADCE0] bg-[#F8F9FA]">
            <div className="max-w-[1060px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#5F6368]">
              <p>
                Dental Monkey · 50-Objection Sales Playbook for the ₹10,000 Dental Clinic Website
                Package
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => handleNavigateView('offer', 'commercial-checklist')}
                  className="hover:text-[#1A73E8] hover:underline"
                >
                  Commercial Checklist
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateView('offer', 'never-promise')}
                  className="hover:text-[#1A73E8] hover:underline"
                >
                  Never-Promise Rules
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateView('roleplay')}
                  className="hover:text-[#1A73E8] hover:underline"
                >
                  Roleplay Studio
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateView('sales-academy')}
                  className="hover:text-[#1A73E8] hover:underline"
                >
                  Sales Skills
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateView('ai-coach')}
                  className="hover:text-[#1A73E8] hover:underline"
                >
                  AI Sales Coach
                </button>
              </div>
            </div>
          </footer>
        </main>
      </div>

      <QuickSearchModal
        open={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        onSelectQuestion={handleSelectQuestion}
        onViewAllResults={handleSearchAll}
      />
    </div>
  );
}
