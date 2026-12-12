export const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/aac',
  'audio/flac',
]);

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

/**
 * Normalizes a browser-reported MIME type (e.g. "audio/webm;codecs=opus")
 * to its base IANA media type ("audio/webm").
 */
export function normalizeMimeType(rawMime: string): string {
  return rawMime.split(';')[0].trim().toLowerCase();
}

export function isSupportedAudioMime(rawMime: string): boolean {
  return ALLOWED_AUDIO_MIME_TYPES.has(normalizeMimeType(rawMime));
}

export function isSupportedImageMime(rawMime: string): boolean {
  return ALLOWED_IMAGE_MIME_TYPES.has(normalizeMimeType(rawMime));
}

export function isSupportedMatchMediaMime(rawMime: string): boolean {
  return isSupportedAudioMime(rawMime) || isSupportedImageMime(rawMime);
}

/**
 * Computes cosine similarity between two equal-length numeric vectors.
 * Returns 0 when vectors are empty, mismatched, or zero-magnitude.
 */
export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    const va = a[i];
    const vb = b[i];
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export interface VectorCandidate<T> {
  item: T;
  vector: readonly number[];
}

export interface RankedMatch<T> {
  item: T;
  similarity: number;
  matchPercent: number;
}

/**
 * Ranks candidate items by cosine similarity to the query vector,
 * returning the top K highest-scoring results.
 */
export function rankByCosineSimilarity<T>(
  queryVector: readonly number[],
  candidates: readonly VectorCandidate<T>[],
  topK = 5
): RankedMatch<T>[] {
  const safeTopK = Math.max(1, Math.min(candidates.length, Math.floor(topK)));
  return candidates
    .map((candidate) => {
      const sim = cosineSimilarity(queryVector, candidate.vector);
      const clamped = Math.max(0, Math.min(1, sim));
      return {
        item: candidate.item,
        similarity: Number(sim.toFixed(4)),
        matchPercent: Math.round(clamped * 100),
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, safeTopK);
}

/**
 * Normalizes a Decisions API score (0..levels-1) to a 0..100 integer percentage
 * and selects the highest-probability rubric description from probabilities/legend.
 */
export function summarizeRubricScore(
  score: number,
  levelsCount: number,
  probabilities?: Record<string, number>,
  legend?: Record<string, string>
): { percent: number; topLabel: string } {
  const maxIndex = Math.max(1, levelsCount - 1);
  const clamped = Math.max(0, Math.min(maxIndex, score));
  const percent = Math.round((clamped / maxIndex) * 100);

  let topLabel = '';
  if (probabilities && legend) {
    const sorted = Object.entries(probabilities).sort(([, a], [, b]) => b - a);
    const topKey = sorted[0]?.[0];
    if (topKey && legend[topKey]) {
      topLabel = legend[topKey];
    }
  }

  return { percent, topLabel };
}
