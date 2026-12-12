import type {
  AcademyProgressState,
  ArticulationCategory,
  ArticulationUpgrade,
  LegendFocusArea,
  SalesLegend,
  SkillLesson,
  SkillTrackId,
} from '../types/salesAcademy';

export function filterSkillLessons(
  lessons: SkillLesson[],
  options: {
    trackId?: SkillTrackId | 'all';
    query?: string;
    onlyIncomplete?: boolean;
    completedIds?: string[];
  }
): SkillLesson[] {
  const trackId = options.trackId ?? 'all';
  const query = (options.query ?? '').trim().toLowerCase();
  const completedSet = new Set(options.completedIds ?? []);

  return lessons.filter((lesson) => {
    if (trackId !== 'all' && lesson.trackId !== trackId) return false;
    if (options.onlyIncomplete && completedSet.has(lesson.id)) return false;
    if (!query) return true;

    const haystack = [
      lesson.code,
      lesson.title,
      lesson.summary,
      lesson.coreConcept,
      lesson.dentalMonkeyExample.situation,
      lesson.dentalMonkeyExample.script,
      ...lesson.stepByStep,
    ]
      .join(' ')
      .toLowerCase();

    return query.split(/\s+/).every((token) => haystack.includes(token));
  });
}

export function filterSalesLegends(
  legends: SalesLegend[],
  options: {
    focusArea?: LegendFocusArea | 'all';
    query?: string;
  }
): SalesLegend[] {
  const focusArea = options.focusArea ?? 'all';
  const query = (options.query ?? '').trim().toLowerCase();

  return legends.filter((legend) => {
    if (focusArea !== 'all' && legend.focusArea !== focusArea) return false;
    if (!query) return true;

    const haystack = [
      legend.name,
      legend.methodology,
      legend.focusArea,
      legend.tagline,
      legend.corePhilosophy,
      legend.dentalMonkeyApplication.dialogue,
      ...legend.signatureTechniques.map((t) => `${t.name} ${t.explanation}`),
    ]
      .join(' ')
      .toLowerCase();

    return query.split(/\s+/).every((token) => haystack.includes(token));
  });
}

export function filterArticulationUpgrades(
  items: ArticulationUpgrade[],
  options: {
    category?: ArticulationCategory | 'all';
    query?: string;
  }
): ArticulationUpgrade[] {
  const category = options.category ?? 'all';
  const query = (options.query ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (!query) return true;

    const haystack = [
      item.category,
      item.context,
      item.weakPhrase,
      item.strongPhrase,
      item.whyItWorks,
    ]
      .join(' ')
      .toLowerCase();

    return query.split(/\s+/).every((token) => haystack.includes(token));
  });
}

export function calculateAcademyProgress(
  totalLessons: number,
  totalLegends: number,
  progress: AcademyProgressState
): {
  completedLessons: number;
  studiedLegends: number;
  totalUnits: number;
  completedUnits: number;
  percentComplete: number;
} {
  const completedLessons = progress.completedLessonIds.length;
  const studiedLegends = progress.studiedLegendIds.length;
  const totalUnits = totalLessons + totalLegends;
  const completedUnits = Math.min(totalUnits, completedLessons + studiedLegends);
  const percentComplete = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  return {
    completedLessons,
    studiedLegends,
    totalUnits,
    completedUnits,
    percentComplete,
  };
}

export function parseAcademyProgress(raw: string | null): AcademyProgressState {
  const empty: AcademyProgressState = {
    completedLessonIds: [],
    studiedLegendIds: [],
    checkedWarmupIds: [],
  };
  if (!raw) return empty;
  try {
    const parsed = JSON.parse(raw) as Partial<AcademyProgressState>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds.filter((x): x is string => typeof x === 'string')
        : [],
      studiedLegendIds: Array.isArray(parsed.studiedLegendIds)
        ? parsed.studiedLegendIds.filter((x): x is string => typeof x === 'string')
        : [],
      checkedWarmupIds: Array.isArray(parsed.checkedWarmupIds)
        ? parsed.checkedWarmupIds.filter((x): x is string => typeof x === 'string')
        : [],
    };
  } catch {
    return empty;
  }
}
