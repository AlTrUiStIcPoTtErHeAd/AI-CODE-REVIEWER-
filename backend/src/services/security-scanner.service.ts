import { SECURITY_PATTERNS } from '../utils/regex-patterns';
import { Severity } from '@prisma/client';

export interface SecurityFinding {
  title: string;
  description: string;
  severity: Severity;
  line?: number;
  codeSnippet?: string;
  recommendation: string;
}

export const scanCodeForSecurity = (
  code: string,
  fileName: string = 'unknown',
): SecurityFinding[] => {
  const findings: SecurityFinding[] = [];
  const lines = code.split('\n');

  // 1. Secrets detection
  let secretMatch;
  while ((secretMatch = SECURITY_PATTERNS.SECRET_KEY.exec(code)) !== null) {
    findings.push({
      title: 'Potential Hardcoded Secret',
      description: `Detected a potential secret or API key: "${secretMatch[1].substring(0, 4)}..."`,
      severity: 'CRITICAL',
      line: getLineNumber(code, secretMatch.index),
      codeSnippet: secretMatch[0],
      recommendation: 'Move secrets to environment variables or a secret manager.',
    });
  }

  // 2. SQL Injection detection
  if (SECURITY_PATTERNS.SQL_INJECTION.test(code)) {
    findings.push({
      title: 'Potential SQL Injection',
      description:
        'SQL query detected using string interpolation instead of parameterized queries.',
      severity: 'HIGH',
      recommendation: 'Use parameterized queries or an ORM to prevent SQL injection.',
    });
  }

  // 3. XSS detection
  if (SECURITY_PATTERNS.DANGEROUS_DOM.test(code) || SECURITY_PATTERNS.REACT_DANGEROUS.test(code)) {
    findings.push({
      title: 'Cross-Site Scripting (XSS) Risk',
      description: 'Use of innerHTML or dangerouslySetInnerHTML can lead to XSS attacks.',
      severity: 'HIGH',
      recommendation:
        'Sanitize user input before rendering or use safer alternatives like textContent.',
    });
  }

  return findings;
};

const getLineNumber = (code: string, index: number): number => {
  return code.substring(0, index).split('\n').length;
};

export const calculateSecurityScore = (findings: SecurityFinding[]): number => {
  let score = 100;
  findings.forEach((f) => {
    if (f.severity === 'CRITICAL') score -= 30;
    if (f.severity === 'HIGH') score -= 15;
    if (f.severity === 'MEDIUM') score -= 5;
    if (f.severity === 'LOW') score -= 2;
  });
  return Math.max(0, score);
};
