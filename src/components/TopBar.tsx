import { Menu, Search } from 'lucide-react';
import type { AppView } from '../types/playbook';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSearch: () => void;
  onToggleMobileMenu: () => void;
  mobileMenuOpen: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'objections', label: 'Objections' },
  { id: 'offer', label: 'Offer & Rules' },
  { id: 'roleplay', label: 'Roleplay' },
  { id: 'sales-academy', label: 'Sales Skills' },
  { id: 'ai-coach', label: 'AI Coach' },
];

export function TopBar({
  activeView,
  onNavigate,
  onOpenSearch,
  onToggleMobileMenu,
  mobileMenuOpen,
}: TopBarProps) {
  const effectiveTab: AppView = activeView === 'article' ? 'objections' : activeView;

  return (
    <header className="sticky top-0 z-40 h-14 sm:h-16 bg-white border-b border-[#DADCE0]">
      <div className="h-full max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand wordmark (single line, no attached pills or subtitles) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-md text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] transition-colors focus-visible:outline-2 focus-visible:outline-[#1A73E8]"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="inline-flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 rounded-md py-1 focus-visible:outline-2 focus-visible:outline-[#1A73E8]"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" fill="#1A73E8" />
              <path
                d="M7.5 8.5C7.5 7.4 8.4 6.5 9.5 6.5H14.5C15.6 6.5 16.5 7.4 16.5 8.5V12.2C16.5 15.1 14.8 17.5 13.7 17.5C13 17.5 12.6 15.6 12 15.6C11.4 15.6 11 17.5 10.3 17.5C9.2 17.5 7.5 15.1 7.5 12.2V8.5Z"
                fill="white"
              />
            </svg>
            <span className="font-[var(--font-display)] text-[19px] font-semibold tracking-tight text-[#202124] whitespace-nowrap">
              Dental Monkey
            </span>
          </button>
        </div>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center h-full gap-5 lg:gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = effectiveTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative h-full inline-flex items-center text-[15.5px] font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-[#1A73E8] ${
                  isActive
                    ? 'text-[#1A73E8]'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#1A73E8] rounded-t-sm"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Quick Search trigger) */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Open quick search"
            className="inline-flex items-center gap-2.5 h-10 px-4 rounded-md bg-[#F1F3F4] hover:bg-[#E8EAED] border border-transparent hover:border-[#DADCE0] text-[15px] text-[#5F6368] hover:text-[#202124] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1A73E8]"
          >
            <Search className="w-4 h-4 text-[#5F6368] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Search playbook</span>
            <span className="sm:hidden">Search</span>
            <kbd className="hidden sm:inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-mono text-[#5F6368] bg-white border border-[#DADCE0] rounded">
              /
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
