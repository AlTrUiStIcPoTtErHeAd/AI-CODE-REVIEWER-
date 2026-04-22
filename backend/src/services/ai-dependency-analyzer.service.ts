import { AI_PATTERNS } from '../utils/regex-patterns';

export interface AIDetectionResult {
  humanPercentage: number;
  aiPercentage: number;
  classification: string;
  summary: string;
  sections: Array<{ line: number; reason: string; code: string }>;
}

export const analyzeAIDependency = (code: string): AIDetectionResult => {
  const sections: Array<{ line: number; reason: string; code: string }> = [];
  const lines = code.split('\n');

  // 1. Generic comment detection
  lines.forEach((line, index) => {
    if (AI_PATTERNS.GENERIC_COMMENT.test(line)) {
      sections.push({
        line: index + 1,
        reason: 'Generic auto-generated style comment detected.',
        code: line.trim(),
      });
    }
  });

  // 2. Repetitive logic detection (simplified)
  let aiScore = sections.length * 10;

  // Calculate percentages
  const aiPercentage = Math.min(100, aiScore);
  const humanPercentage = 100 - aiPercentage;

  let classification = 'Mostly Human Written';
  if (aiPercentage > 80) classification = 'Fully AI Generated Pattern Detected';
  else if (aiPercentage > 60) classification = 'High AI Dependency';
  else if (aiPercentage > 40) classification = 'Balanced Human + AI';
  else if (aiPercentage > 20) classification = 'Human with AI Assistance';

  return {
    humanPercentage,
    aiPercentage,
    classification,
    summary: `Code exhibits ${classification.toLowerCase()} markers.`,
    sections,
  };
};
