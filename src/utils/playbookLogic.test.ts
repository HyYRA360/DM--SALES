import test from 'node:test';
import assert from 'node:assert/strict';
import { OBJECTIONS } from '../data/objections';
import {
  CATEGORIES,
  COMMERCIAL_DETAILS_TO_CONFIRM,
  GUARDRAIL_SCENARIOS,
  OFFER_PILLARS,
  OFFER_SUMMARY,
} from '../data/playbookReference';
import {
  buildRoleplayDeck,
  calculatePracticeSummary,
  calculateValuationTotals,
  filterObjections,
  formatINR,
  getAdjacentObjections,
  parsePersistedState,
} from './playbookLogic';

test('all 50 objections exist in exact order 1..50 with all 6 fields populated', () => {
  assert.equal(OBJECTIONS.length, 50);
  OBJECTIONS.forEach((obj, idx) => {
    assert.equal(obj.number, idx + 1);
    assert.ok(obj.question.length > 5, `Q${obj.number} missing question`);
    assert.ok(obj.directAnswer.length > 20, `Q${obj.number} missing directAnswer`);
    assert.ok(obj.reallyAsking.length > 10, `Q${obj.number} missing reallyAsking`);
    assert.ok(obj.salespersonMove.length > 10, `Q${obj.number} missing salespersonMove`);
    assert.ok(obj.illustrativeExample.length > 10, `Q${obj.number} missing illustrativeExample`);
    assert.ok(obj.nextQuestion.length > 5, `Q${obj.number} missing nextQuestion`);
    assert.ok(obj.doNotPromise.length > 10, `Q${obj.number} missing doNotPromise`);
  });
});

test('category counts sum to 50 and match declared category counts', () => {
  const totalDeclared = CATEGORIES.reduce((sum, c) => sum + c.count, 0);
  assert.equal(totalDeclared, 50);

  for (const cat of CATEGORIES) {
    const actual = OBJECTIONS.filter((o) => o.categoryId === cat.id).length;
    assert.equal(actual, cat.count, `Mismatch in category ${cat.id}`);
  }
});

test('offer pillar item values match stated values and total ₹54,551 with ₹44,551 saving', () => {
  for (const pillar of OFFER_PILLARS) {
    const sum = pillar.items.reduce((acc, item) => acc + item.value, 0);
    assert.equal(sum, pillar.statedValue, `Pillar ${pillar.id} sum mismatch`);
  }

  const totals = calculateValuationTotals(OFFER_PILLARS, OFFER_SUMMARY.campaignPrice);
  assert.equal(totals.totalStatedValue, 54551);
  assert.equal(totals.statedSaving, 44551);
  assert.equal(totals.itemCount, 14);
  assert.equal(formatINR(54551), '₹54,551');
});

test('search matches by question code, keyword, and multi-word queries', () => {
  const byCode = filterObjections(OBJECTIONS, { query: 'Q03' });
  assert.equal(byCode[0]?.number, 3);

  const byGst = filterObjections(OBJECTIONS, { query: 'GST' });
  assert.equal(byGst[0]?.number, 3);

  const byFreelancer = filterObjections(OBJECTIONS, { query: '5,000 freelancer' });
  assert.equal(byFreelancer[0]?.number, 50);

  const byWhatsapp = filterObjections(OBJECTIONS, { query: 'WhatsApp receptionist' });
  assert.ok(byWhatsapp.some((o) => o.number === 19));

  const noMatch = filterObjections(OBJECTIONS, { query: 'xyz_unmatched_term_999' });
  assert.equal(noMatch.length, 0);
});

test('filtering by category, bookmarks, and practice status works accurately', () => {
  const credibility = filterObjections(OBJECTIONS, { categoryId: 'credibility-risk' });
  assert.equal(credibility.length, 8);
  assert.equal(credibility[0].number, 21);
  assert.equal(credibility[7].number, 28);

  const bookmarked = filterObjections(OBJECTIONS, {
    bookmarks: [1, 19, 50],
    onlyBookmarked: true,
  });
  assert.deepEqual(
    bookmarked.map((o) => o.number),
    [1, 19, 50]
  );

  const reviewOnly = filterObjections(OBJECTIONS, {
    practiceStatus: { 3: 'needs-review', 4: 'mastered' },
    practiceFilter: 'needs-review',
  });
  assert.deepEqual(
    reviewOnly.map((o) => o.number),
    [3]
  );
});

test('adjacent objections and roleplay deck prioritization work as expected', () => {
  const firstAdj = getAdjacentObjections(OBJECTIONS, 1);
  assert.equal(firstAdj.prev, null);
  assert.equal(firstAdj.next?.number, 2);

  const lastAdj = getAdjacentObjections(OBJECTIONS, 50);
  assert.equal(lastAdj.prev?.number, 49);
  assert.equal(lastAdj.next, null);

  const deck = buildRoleplayDeck(OBJECTIONS, 'ownership-handover', 'unmastered', {
    40: 'mastered',
    42: 'needs-review',
  });
  assert.deepEqual(
    deck.map((o) => o.number),
    [42, 41, 43, 44]
  );

  const summary = calculatePracticeSummary(50, {
    1: 'mastered',
    2: 'mastered',
    3: 'needs-review',
  });
  assert.equal(summary.mastered, 2);
  assert.equal(summary.needsReview, 1);
  assert.equal(summary.unpracticed, 47);
  assert.equal(summary.masteryPercent, 4);
});

test('persisted state parser handles corrupted JSON and filters invalid entries', () => {
  const invalid = parsePersistedState('{not-valid-json');
  assert.deepEqual(invalid.bookmarks, []);

  const sanitized = parsePersistedState(
    JSON.stringify({
      bookmarks: [1, 99, -5, 50],
      practiceStatus: { 3: 'mastered', 99: 'mastered', 4: 'bad-value' },
      confirmedCommercialIds: ['gst-treatment'],
      recentViewed: [10, 12],
    })
  );
  assert.deepEqual(sanitized.bookmarks, [1, 50]);
  assert.deepEqual(sanitized.practiceStatus, { 3: 'mastered' });
  assert.deepEqual(sanitized.confirmedCommercialIds, ['gst-treatment']);
  assert.deepEqual(sanitized.recentViewed, [10, 12]);
});

test('commercial details and guardrail scenarios reference valid question numbers', () => {
  assert.equal(COMMERCIAL_DETAILS_TO_CONFIRM.length, 11);
  for (const item of COMMERCIAL_DETAILS_TO_CONFIRM) {
    for (const qn of item.relatedQuestionNumbers) {
      assert.ok(qn >= 1 && qn <= 50, `Invalid related question ${qn} on ${item.id}`);
    }
  }
  assert.ok(GUARDRAIL_SCENARIOS.length >= 8);
  for (const s of GUARDRAIL_SCENARIOS) {
    assert.ok(s.relatedQuestionNumber >= 1 && s.relatedQuestionNumber <= 50);
  }
});
