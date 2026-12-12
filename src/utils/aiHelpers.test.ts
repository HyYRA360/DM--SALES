import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cosineSimilarity,
  isSupportedAudioMime,
  isSupportedImageMime,
  isSupportedMatchMediaMime,
  normalizeMimeType,
  rankByCosineSimilarity,
  summarizeRubricScore,
} from './aiHelpers';

test('cosineSimilarity computes exact similarity and handles edge cases', () => {
  assert.equal(cosineSimilarity([1, 0, 0], [1, 0, 0]), 1);
  assert.equal(cosineSimilarity([1, 0], [0, 1]), 0);
  assert.ok(Math.abs(cosineSimilarity([1, 1], [1, 0]) - Math.SQRT1_2) < 1e-6);
  assert.equal(cosineSimilarity([], []), 0);
  assert.equal(cosineSimilarity([1, 2], [1]), 0);
  assert.equal(cosineSimilarity([0, 0], [1, 1]), 0);
});

test('rankByCosineSimilarity orders candidates descending and respects topK', () => {
  const ranked = rankByCosineSimilarity(
    [1, 0, 0],
    [
      { item: 'Q10', vector: [0, 1, 0] },
      { item: 'Q03', vector: [0.95, 0.31, 0] },
      { item: 'Q01', vector: [0.6, 0.8, 0] },
    ],
    2
  );

  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].item, 'Q03');
  assert.equal(ranked[1].item, 'Q01');
  assert.ok(ranked[0].matchPercent > ranked[1].matchPercent);
});

test('MIME helpers normalize codecs and validate allowed audio and image types', () => {
  assert.equal(normalizeMimeType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(isSupportedAudioMime('audio/webm;codecs=opus'), true);
  assert.equal(isSupportedAudioMime('audio/mpeg'), true);
  assert.equal(isSupportedAudioMime('application/javascript'), false);
  assert.equal(isSupportedImageMime('image/png'), true);
  assert.equal(isSupportedImageMime('image/svg+xml'), false);
  assert.equal(isSupportedMatchMediaMime('image/jpeg'), true);
  assert.equal(isSupportedMatchMediaMime('audio/wav'), true);
  assert.equal(isSupportedMatchMediaMime('text/html'), false);
});

test('summarizeRubricScore normalizes expected score and selects top rubric label', () => {
  const result = summarizeRubricScore(
    2.4,
    4,
    { '0': 0.05, '1': 0.1, '2': 0.3, '3': 0.55 },
    {
      '0': 'Off-policy',
      '1': 'Weak',
      '2': 'Good',
      '3': 'Call-ready benchmark',
    }
  );
  assert.equal(result.percent, 80);
  assert.equal(result.topLabel, 'Call-ready benchmark');
});
