import { parseAST } from '../utils/ast-parser';

export const analyzeNaming = (code: string) => {
  const analysis = parseAST(code);
  const issues: string[] = [];

  const isCamelCase = (str: string) => /^[a-z][a-zA-Z0-9]*$/.test(str);

  analysis.variables.forEach((v) => {
    if (!isCamelCase(v)) issues.push(`Variable '${v}' should be camelCase.`);
  });

  analysis.functions.forEach((f) => {
    if (!isCamelCase(f)) issues.push(`Function '${f}' should be camelCase.`);
  });

  const score = Math.max(0, 100 - issues.length * 5);

  return {
    score,
    issues,
  };
};
