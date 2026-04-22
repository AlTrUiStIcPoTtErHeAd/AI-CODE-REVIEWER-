import { parseAST, ASTAnalysis } from '../utils/ast-parser';

export const analyzeComplexity = (code: string) => {
  const analysis = parseAST(code);

  // Cyclomatic complexity estimation
  const score = Math.max(0, 100 - analysis.complexity * 2);

  return {
    score,
    metrics: analysis,
    verdict: score > 80 ? 'Low' : score > 50 ? 'Medium' : 'High',
  };
};
