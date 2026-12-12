import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARTICULATION_UPGRADES,
  PRE_CALL_WARMUP_ITEMS,
  SALES_LEGENDS,
  SKILL_LESSONS,
  SKILL_TRACKS,
} from '../data/salesAcademyData';
import {
  calculateAcademyProgress,
  filterArticulationUpgrades,
  filterSalesLegends,
  filterSkillLessons,
  parseAcademyProgress,
} from './salesAcademyLogic';

test('Sales Academy curriculum covers all 6 skill tracks, 8 legends, and 12 articulation upgrades with valid Q links', () => {
  assert.equal(SKILL_TRACKS.length, 6);
  assert.ok(SKILL_LESSONS.length >= 14);
  assert.equal(SALES_LEGENDS.length, 8);
  assert.equal(ARTICULATION_UPGRADES.length, 12);
  assert.equal(PRE_CALL_WARMUP_ITEMS.length, 4);

  const trackIds = new Set(SKILL_TRACKS.map((t) => t.id));
  for (const track of SKILL_TRACKS) {
    const lessonsInTrack = SKILL_LESSONS.filter((l) => l.trackId === track.id);
    assert.ok(lessonsInTrack.length >= 2, `Track ${track.id} should have at least 2 lessons`);
  }

  for (const lesson of SKILL_LESSONS) {
    assert.ok(trackIds.has(lesson.trackId));
    assert.ok(lesson.stepByStep.length >= 3);
    for (const qNum of lesson.relatedQuestionNumbers) {
      assert.ok(qNum >= 1 && qNum <= 50, `Lesson ${lesson.id} links invalid Q${qNum}`);
    }
  }

  for (const legend of SALES_LEGENDS) {
    assert.ok(legend.signatureTechniques.length >= 3);
    for (const qNum of legend.relatedQuestionNumbers) {
      assert.ok(qNum >= 1 && qNum <= 50, `Legend ${legend.id} links invalid Q${qNum}`);
    }
  }
});

test('filterSkillLessons filters accurately by track, keyword, and completion state', () => {
  const coldCalls = filterSkillLessons(SKILL_LESSONS, { trackId: 'cold-calling' });
  assert.equal(coldCalls.length, 3);
  assert.ok(coldCalls.every((l) => l.trackId === 'cold-calling'));

  const pauseLessons = filterSkillLessons(SKILL_LESSONS, { query: 'downward inflection' });
  assert.ok(pauseLessons.some((l) => l.id === 'ar-voice-pauses'));

  const remaining = filterSkillLessons(SKILL_LESSONS, {
    trackId: 'cold-calling',
    onlyIncomplete: true,
    completedIds: ['cc-permission-opener'],
  });
  assert.equal(remaining.length, 2);
});

test('filterSalesLegends filters by focus area and multi-word query', () => {
  const discoveryLegends = filterSalesLegends(SALES_LEGENDS, { focusArea: 'Discovery' });
  assert.equal(discoveryLegends.length, 2);

  const voss = filterSalesLegends(SALES_LEGENDS, { query: 'tactical empathy mirroring' });
  assert.equal(voss.length, 1);
  assert.equal(voss[0].id, 'chris-voss');
});

test('filterArticulationUpgrades filters by category and phrase query', () => {
  const coldOpeners = filterArticulationUpgrades(ARTICULATION_UPGRADES, {
    category: 'Cold Opening',
  });
  assert.equal(coldOpeners.length, 2);

  const gstMatches = filterArticulationUpgrades(ARTICULATION_UPGRADES, { query: 'GST' });
  assert.equal(gstMatches.length, 1);
  assert.equal(gstMatches[0].id, 'art-4');
});

test('calculateAcademyProgress and parseAcademyProgress compute totals and handle invalid JSON', () => {
  const summary = calculateAcademyProgress(14, 8, {
    completedLessonIds: ['cc-permission-opener', 'ar-answer-first'],
    studiedLegendIds: ['chris-voss', 'neil-rackham'],
    checkedWarmupIds: [],
  });
  assert.equal(summary.completedLessons, 2);
  assert.equal(summary.studiedLegends, 2);
  assert.equal(summary.totalUnits, 22);
  assert.equal(summary.completedUnits, 4);
  assert.equal(summary.percentComplete, 18);

  const bad = parseAcademyProgress('{broken json');
  assert.deepEqual(bad, { completedLessonIds: [], studiedLegendIds: [], checkedWarmupIds: [] });

  const valid = parseAcademyProgress(
    JSON.stringify({
      completedLessonIds: ['cc-permission-opener', 123],
      studiedLegendIds: ['chris-voss'],
      checkedWarmupIds: ['warmup-posture'],
    })
  );
  assert.deepEqual(valid.completedLessonIds, ['cc-permission-opener']);
  assert.deepEqual(valid.studiedLegendIds, ['chris-voss']);
  assert.deepEqual(valid.checkedWarmupIds, ['warmup-posture']);
});
