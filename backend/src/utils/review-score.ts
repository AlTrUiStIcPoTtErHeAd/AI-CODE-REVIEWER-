export interface RawScores {
  quality: number;
  readability: number;
  security: number;
  maintainability: number;
  bugProbability: number;
}

export const calculateFinalScore = (scores: RawScores): number => {
  // Weighted average: Security and Quality are most important
  const weights = {
    quality: 0.3,
    readability: 0.15,
    security: 0.3,
    maintainability: 0.15,
    bugProbability: 0.1, // bugProbability is usually a negative factor, so we invert it
  };

  const finalScore =
    scores.quality * weights.quality +
    scores.readability * weights.readability +
    scores.security * weights.security +
    scores.maintainability * weights.maintainability +
    (100 - scores.bugProbability) * weights.bugProbability;

  return Math.round(finalScore);
};
