import type {
  CategoryId,
  ObjectionScript,
  OfferPillar,
  PersistedPlaybookState,
  PracticeStatus,
} from '../types/playbook';

export const DEFAULT_PERSISTED_STATE: PersistedPlaybookState = {
  bookmarks: [],
  practiceStatus: {},
  confirmedCommercialIds: [],
  recentViewed: [],
};

export interface FilterObjectionsOptions {
  query?: string;
  categoryId?: CategoryId | 'all';
  bookmarks?: number[];
  onlyBookmarked?: boolean;
  practiceStatus?: Record<number, PracticeStatus>;
  practiceFilter?: 'all' | 'unpracticed' | 'needs-review' | 'mastered';
}

export function normalizeQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function scoreObjectionMatch(objection: ObjectionScript, rawQuery: string): number {
  const q = normalizeQuery(rawQuery);
  if (!q) return 1;

  // Exact question code / number match (e.g., "3", "03", "q3", "q03")
  const numericMatch = q.match(/^q?0?(\d{1,2})$/);
  if (numericMatch) {
    const targetNum = Number(numericMatch[1]);
    if (objection.number === targetNum) return 1000;
  }

  let score = 0;
  const questionLower = objection.question.toLowerCase();
  const directLower = objection.directAnswer.toLowerCase();
  const reallyLower = objection.reallyAsking.toLowerCase();
  const moveLower = objection.salespersonMove.toLowerCase();
  const exampleLower = objection.illustrativeExample.toLowerCase();
  const nextLower = objection.nextQuestion.toLowerCase();
  const guardLower = objection.doNotPromise.toLowerCase();
  const codeLower = objection.code.toLowerCase();

  // Exact phrase boosts
  if (codeLower === q) score += 500;
  if (questionLower.includes(q)) score += 120;
  if (directLower.includes(q)) score += 70;
  if (reallyLower.includes(q)) score += 45;
  if (moveLower.includes(q)) score += 40;
  if (guardLower.includes(q)) score += 35;
  if (nextLower.includes(q)) score += 25;
  if (exampleLower.includes(q)) score += 20;

  // Token-level matching for multi-word queries
  const tokens = q.split(' ').filter((t) => t.length >= 2);
  if (tokens.length > 1) {
    const combined = `${codeLower} ${questionLower} ${directLower} ${reallyLower} ${moveLower} ${exampleLower} ${nextLower} ${guardLower}`;
    const allTokensPresent = tokens.every((token) => combined.includes(token));
    if (allTokensPresent) {
      score += 50;
      for (const token of tokens) {
        if (questionLower.includes(token)) score += 20;
        else if (directLower.includes(token)) score += 10;
        else score += 4;
      }
    }
  }

  return score;
}

export function filterObjections(
  objections: ObjectionScript[],
  options: FilterObjectionsOptions = {}
): ObjectionScript[] {
  const {
    query = '',
    categoryId = 'all',
    bookmarks = [],
    onlyBookmarked = false,
    practiceStatus = {},
    practiceFilter = 'all',
  } = options;

  const bookmarkSet = new Set(bookmarks);
  const normalized = normalizeQuery(query);

  const scored: { item: ObjectionScript; score: number }[] = [];

  for (const item of objections) {
    if (categoryId !== 'all' && item.categoryId !== categoryId) continue;
    if (onlyBookmarked && !bookmarkSet.has(item.number)) continue;

    const status: PracticeStatus = practiceStatus[item.number] ?? 'unpracticed';
    if (practiceFilter !== 'all' && status !== practiceFilter) continue;

    const score = normalized ? scoreObjectionMatch(item, normalized) : 1;
    if (score > 0) {
      scored.push({ item, score });
    }
  }

  if (normalized) {
    scored.sort((a, b) => b.score - a.score || a.item.number - b.item.number);
  } else {
    scored.sort((a, b) => a.item.number - b.item.number);
  }

  return scored.map((entry) => entry.item);
}

export function calculateValuationTotals(
  pillars: OfferPillar[],
  campaignPrice: number
): {
  totalStatedValue: number;
  statedSaving: number;
  discountPercent: number;
  itemCount: number;
} {
  const totalStatedValue = pillars.reduce((sum, pillar) => {
    const pillarSum = pillar.items.reduce((acc, item) => acc + item.value, 0);
    return sum + pillarSum;
  }, 0);

  const itemCount = pillars.reduce((sum, pillar) => sum + pillar.items.length, 0);
  const statedSaving = Math.max(0, totalStatedValue - campaignPrice);
  const discountPercent =
    totalStatedValue > 0 ? Math.round((statedSaving / totalStatedValue) * 100) : 0;

  return {
    totalStatedValue,
    statedSaving,
    discountPercent,
    itemCount,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function getAdjacentObjections(
  objections: ObjectionScript[],
  currentNumber: number
): { prev: ObjectionScript | null; next: ObjectionScript | null } {
  const index = objections.findIndex((o) => o.number === currentNumber);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? objections[index - 1] : null,
    next: index < objections.length - 1 ? objections[index + 1] : null,
  };
}

export function calculatePracticeSummary(
  totalObjections: number,
  practiceStatus: Record<number, PracticeStatus>
): {
  mastered: number;
  needsReview: number;
  unpracticed: number;
  masteryPercent: number;
} {
  let mastered = 0;
  let needsReview = 0;

  for (const status of Object.values(practiceStatus)) {
    if (status === 'mastered') mastered += 1;
    else if (status === 'needs-review') needsReview += 1;
  }

  const unpracticed = Math.max(0, totalObjections - mastered - needsReview);
  const masteryPercent =
    totalObjections > 0 ? Math.round((mastered / totalObjections) * 100) : 0;

  return { mastered, needsReview, unpracticed, masteryPercent };
}

export function buildRoleplayDeck(
  objections: ObjectionScript[],
  categoryId: CategoryId | 'all',
  focusMode: 'all' | 'unmastered',
  practiceStatus: Record<number, PracticeStatus>
): ObjectionScript[] {
  const pool = objections.filter((obj) => {
    if (categoryId !== 'all' && obj.categoryId !== categoryId) return false;
    if (focusMode === 'unmastered' && practiceStatus[obj.number] === 'mastered') {
      return false;
    }
    return true;
  });

  // Prioritize needs-review first, then unpracticed, then mastered
  const rank = (num: number): number => {
    const s = practiceStatus[num] ?? 'unpracticed';
    if (s === 'needs-review') return 0;
    if (s === 'unpracticed') return 1;
    return 2;
  };

  return [...pool].sort((a, b) => rank(a.number) - rank(b.number) || a.number - b.number);
}

export function parsePersistedState(raw: string | null): PersistedPlaybookState {
  if (!raw) return { ...DEFAULT_PERSISTED_STATE };
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedPlaybookState>;
    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 50)
      : [];
    const confirmedCommercialIds = Array.isArray(parsed.confirmedCommercialIds)
      ? parsed.confirmedCommercialIds.filter((s): s is string => typeof s === 'string')
      : [];
    const recentViewed = Array.isArray(parsed.recentViewed)
      ? parsed.recentViewed
          .filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 50)
          .slice(0, 8)
      : [];
    const practiceStatus: Record<number, PracticeStatus> = {};
    if (parsed.practiceStatus && typeof parsed.practiceStatus === 'object') {
      for (const [k, v] of Object.entries(parsed.practiceStatus)) {
        const num = Number(k);
        if (
          Number.isInteger(num) &&
          num >= 1 &&
          num <= 50 &&
          (v === 'mastered' || v === 'needs-review' || v === 'unpracticed')
        ) {
          practiceStatus[num] = v;
        }
      }
    }
    return { bookmarks, practiceStatus, confirmedCommercialIds, recentViewed };
  } catch {
    return { ...DEFAULT_PERSISTED_STATE };
  }
}
