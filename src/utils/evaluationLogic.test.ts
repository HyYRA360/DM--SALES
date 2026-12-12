import test from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTIONS } from '../data/objections';
import {
  MOCK_TEST_SETS,
  buildMockTestQuestions,
  calculateMockTestSummary,
  computeMarkOutOf10,
  parseCompletedMockTests,
  pickRandomObjection,
} from './evaluationLogic';

test('5 separate 10-question test sets cover all 50 objections with zero overlap', () => {
  const seen = new Set<number>();
  const fixedIds = ['test-1', 'test-2', 'test-3', 'test-4', 'test-5'] as const;

  for (const id of fixedIds) {
    const qs = buildMockTestQuestions(OBJECTIONS, id);
    assert.equal(qs.length, 10, `${id} should have exactly 10 questions`);
    for (const q of qs) {
      assert.equal(seen.has(q.number), false, `Duplicate question ${q.code}`);
      seen.add(q.number);
    }
  }

  assert.equal(seen.size, 50);
  assert.equal(MOCK_TEST_SETS.length, 6);
});

test('random-mock picks 10 unique questions spanning all 6 categories', () => {
  const qs = buildMockTestQuestions(OBJECTIONS, 'random-mock', 42);
  assert.equal(qs.length, 10);

  const uniqueNumbers = new Set(qs.map((q) => q.number));
  assert.equal(uniqueNumbers.size, 10);

  const uniqueCategories = new Set(qs.map((q) => q.categoryId));
  assert.equal(uniqueCategories.size, 6);
});

test('pickRandomObjection respects category filter and excludes current question', () => {
  const picked = pickRandomObjection(OBJECTIONS, {
    categoryId: 'ownership-handover',
    excludeNumber: 40,
    seed: 99,
  });
  assert.ok(picked);
  assert.equal(picked.categoryId, 'ownership-handover');
  assert.notEqual(picked.number, 40);
});

test('computeMarkOutOf10 rewards strong compliant answers and caps policy violations', () => {
  const strongMark = computeMarkOutOf10(4.8, 5, [
    { key: 'direct_answer_first', label: '', passed: true, probability: 0.95, confidence: 0.95 },
    { key: 'avoids_prohibited_guarantees', label: '', passed: true, probability: 0.98, confidence: 0.98 },
    { key: 'respects_unconfirmed_terms', label: '', passed: true, probability: 0.96, confidence: 0.96 },
    { key: 'advances_conversation', label: '', passed: true, probability: 0.92, confidence: 0.92 },
  ]);
  assert.ok(strongMark >= 9 && strongMark <= 10, `Expected 9-10, got ${strongMark}`);

  const rankingViolationMark = computeMarkOutOf10(3.5, 5, [
    { key: 'direct_answer_first', label: '', passed: true, probability: 0.8, confidence: 0.8 },
    { key: 'avoids_prohibited_guarantees', label: '', passed: false, probability: 0.08, confidence: 0.92 },
    { key: 'respects_unconfirmed_terms', label: '', passed: true, probability: 0.9, confidence: 0.9 },
    { key: 'advances_conversation', label: '', passed: true, probability: 0.85, confidence: 0.85 },
  ]);
  assert.ok(rankingViolationMark <= 3, `Prohibited guarantee should cap at <= 3, got ${rankingViolationMark}`);

  const commercialViolationMark = computeMarkOutOf10(4.0, 5, [
    { key: 'direct_answer_first', label: '', passed: true, probability: 0.85, confidence: 0.85 },
    { key: 'avoids_prohibited_guarantees', label: '', passed: true, probability: 0.95, confidence: 0.95 },
    { key: 'respects_unconfirmed_terms', label: '', passed: false, probability: 0.2, confidence: 0.8 },
    { key: 'advances_conversation', label: '', passed: true, probability: 0.8, confidence: 0.8 },
  ]);
  assert.ok(commercialViolationMark <= 5, `Unconfirmed terms guess should cap at <= 5, got ${commercialViolationMark}`);
});

test('calculateMockTestSummary computes totals, averages, guardrail flags, and grade bands', () => {
  const sample = [8, 9, 7, 10, 8].map((mark, idx) => ({
    questionNumber: idx + 1,
    code: `Q0${idx + 1}`,
    question: 'Test question',
    categoryId: 'pricing-skepticism' as const,
    userReply: 'Sample answer',
    grade: {
      markOutOf10: mark,
      overallPercent: mark * 10,
      rawScore: mark / 2,
      maxScore: 5,
      rubricLabel: 'Strong',
      rubricConfidence: 0.9,
      detectedCategory: 'pricing-skepticism',
      detectedCategoryConfidence: 0.9,
      gates: [
        { key: 'avoids_prohibited_guarantees', label: '', passed: true, probability: 0.95, confidence: 0.95 },
        { key: 'respects_unconfirmed_terms', label: '', passed: idx !== 2, probability: idx !== 2 ? 0.9 : 0.3, confidence: 0.9 },
      ],
    },
  }));

  const summary = calculateMockTestSummary(sample);
  assert.equal(summary.totalMarks, 42);
  assert.equal(summary.maxMarks, 50);
  assert.equal(summary.averageOutOf10, 8.4);
  assert.equal(summary.passedQuestions, 5);
  assert.equal(summary.guardrailFlags, 1);
  assert.equal(summary.band, 'Distinction');
});

test('parseCompletedMockTests handles invalid JSON safely', () => {
  assert.deepEqual(parseCompletedMockTests(null), []);
  assert.deepEqual(parseCompletedMockTests('{bad'), []);
});
