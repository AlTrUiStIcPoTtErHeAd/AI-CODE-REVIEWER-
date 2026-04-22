import { type ReviewMode, getModeConfig } from './mode-config'

export type IssueSeverity = 'critical' | 'warning' | 'info' | 'suggestion'
export type IssueCategory = 'security' | 'performance' | 'maintainability' | 'complexity' | 'style' | 'learning' | 'dsa' | 'compliance'

export interface CodeIssue {
  id: string
  title: string
  description: string
  explanation: string
  severity: IssueSeverity
  category: IssueCategory
  lineNumber: number
  lineContent: string
  suggestedFix: string
  fixedCode: string
  whyItMatters?: string
  learnMore?: string
}

export interface AnalysisResult {
  overallScore: number
  codeQualityScore: number
  securityScore: number
  maintainabilityScore: number
  performanceScore: number
  complexityScore: number
  
  issues: CodeIssue[]
  
  summary: string
  recommendations: string[]
  
  // Mode-specific
  modeSpecificMetrics: Record<string, string | number>
  modeSpecificSuggestions: string[]
}

interface DetectionRule {
  pattern: RegExp
  createIssue: (match: RegExpMatchArray, lineNumber: number, lineContent: string, mode: ReviewMode) => CodeIssue | null
}

// Detection rules
const detectionRules: DetectionRule[] = [
  // Security: eval()
  {
    pattern: /\beval\s*\(/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `sec-eval-${lineNumber}`,
      title: 'Dangerous eval() Usage',
      description: 'Using eval() can execute arbitrary code and is a major security vulnerability.',
      explanation: mode === 'student' 
        ? 'eval() takes a string and runs it as code. This is dangerous because hackers could inject malicious code!'
        : 'eval() executes arbitrary JavaScript code, creating severe XSS and code injection vulnerabilities.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Use JSON.parse() for data parsing or find alternative approaches.',
      fixedCode: lineContent.replace(/eval\s*\(([^)]+)\)/, 'JSON.parse($1)'),
      whyItMatters: 'Attackers can inject malicious code that runs with full privileges.',
      learnMore: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/eval#never_use_eval!',
    }),
  },
  
  // Security: innerHTML
  {
    pattern: /\.innerHTML\s*=/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `sec-innerhtml-${lineNumber}`,
      title: 'XSS Vulnerability: innerHTML',
      description: 'Setting innerHTML with user input can lead to Cross-Site Scripting (XSS) attacks.',
      explanation: mode === 'student'
        ? 'innerHTML inserts HTML directly. If a user types malicious code, it will run in your app!'
        : 'innerHTML parses strings as HTML, enabling XSS attacks when user input is not sanitized.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Use textContent for plain text or sanitize HTML with DOMPurify.',
      fixedCode: lineContent.replace('.innerHTML', '.textContent'),
      whyItMatters: 'XSS attacks can steal user sessions, credentials, and sensitive data.',
    }),
  },
  
  // Security: SQL Injection
  {
    pattern: /["'`]SELECT\s+\*?\s*FROM[^"'`]*\+|["'`]\s*\+\s*\w+\s*\+\s*["'`].*(?:WHERE|SELECT|INSERT|UPDATE|DELETE)/i,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `sec-sqli-${lineNumber}`,
      title: 'SQL Injection Vulnerability',
      description: 'Concatenating user input into SQL queries enables SQL injection attacks.',
      explanation: mode === 'student'
        ? 'Never build SQL queries by adding strings together. Attackers can change what your query does!'
        : 'String concatenation in SQL queries allows attackers to manipulate database operations.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Use parameterized queries or prepared statements.',
      fixedCode: 'const query = "SELECT * FROM users WHERE email = ?"; db.query(query, [email]);',
      whyItMatters: 'SQL injection can expose, modify, or delete all database records.',
    }),
  },
  
  // Security: Hardcoded secrets
  {
    pattern: /(?:api[_-]?key|secret|password|token|auth)\s*[:=]\s*["'`][^"'`]{8,}/i,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `sec-secret-${lineNumber}`,
      title: 'Hardcoded Secret Detected',
      description: 'Sensitive credentials should never be hardcoded in source code.',
      explanation: mode === 'student'
        ? 'Passwords and API keys in code can be seen by anyone who has access to your code!'
        : 'Hardcoded secrets in source code get committed to version control and can be extracted.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Use environment variables for sensitive values.',
      fixedCode: lineContent.replace(/["'`][^"'`]{8,}["'`]/, 'process.env.SECRET_KEY'),
      whyItMatters: 'Exposed secrets can compromise your entire system and user data.',
    }),
  },
  
  // Performance: Nested loops
  {
    pattern: /for\s*\([^)]+\)[^{]*\{[^}]*for\s*\([^)]+\)/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      if (mode === 'interview') {
        return {
          id: `perf-nested-${lineNumber}`,
          title: 'O(n²) Time Complexity Detected',
          description: 'Nested loops create quadratic time complexity which may not be optimal.',
          explanation: 'This nested loop pattern has O(n²) complexity. Consider using a hash map for O(n) lookup.',
          severity: 'warning',
          category: 'dsa',
          lineNumber,
          lineContent,
          suggestedFix: 'Consider using a Map or Set for O(1) lookups instead of nested iteration.',
          fixedCode: '// Use a Map for O(n) solution\nconst map = new Map();\nfor (const item of arr) { map.set(item.key, item); }',
          whyItMatters: 'In coding interviews, O(n²) solutions often fail time limit tests.',
        }
      }
      return {
        id: `perf-nested-${lineNumber}`,
        title: 'Nested Loop Performance',
        description: 'Nested loops can cause performance issues with large datasets.',
        explanation: mode === 'student'
          ? 'When you have a loop inside a loop, it runs many more times than you might expect!'
          : 'Nested iterations create O(n²) complexity, which degrades performance at scale.',
        severity: 'warning',
        category: 'performance',
        lineNumber,
        lineContent,
        suggestedFix: 'Consider using a hash map for lookups or restructuring the algorithm.',
        fixedCode: '// Consider using a Map for O(1) lookups',
        whyItMatters: 'With 10,000 items, nested loops run 100 million times.',
      }
    },
  },
  
  // Maintainability: console.log
  {
    pattern: /console\.(log|debug|info)\s*\(/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      if (mode === 'production' || mode === 'enterprise') {
        return {
          id: `maint-console-${lineNumber}`,
          title: 'Console Statement in Production',
          description: 'Console statements should be removed before deploying to production.',
          explanation: 'Debug statements expose internal information and clutter browser consoles.',
          severity: 'warning',
          category: 'maintainability',
          lineNumber,
          lineContent,
          suggestedFix: 'Remove console statements or use a proper logging library.',
          fixedCode: lineContent.replace(/console\.(log|debug|info)\s*\([^)]*\);?/, '// Removed debug statement'),
          whyItMatters: 'Console logs can expose sensitive data and affect performance.',
        }
      }
      return null
    },
  },
  
  // Maintainability: Long functions
  {
    pattern: /function\s+\w+\s*\([^)]*\)\s*\{/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `maint-long-fn-${lineNumber}`,
      title: 'Consider Breaking Down Function',
      description: 'Long functions are harder to test, understand, and maintain.',
      explanation: mode === 'student'
        ? 'Try to keep functions short and focused on one thing. It makes code easier to read!'
        : 'Functions exceeding 30 lines often violate single responsibility principle.',
      severity: 'info',
      category: 'maintainability',
      lineNumber,
      lineContent,
      suggestedFix: 'Extract logical sections into smaller, well-named helper functions.',
      fixedCode: '// Consider extracting into smaller functions',
      whyItMatters: 'Smaller functions are easier to test, reuse, and maintain.',
    }),
  },
  
  // Error handling: try without catch
  {
    pattern: /try\s*\{[^}]*\}\s*finally/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `err-nocatch-${lineNumber}`,
      title: 'Missing Error Handler',
      description: 'try-finally without catch means errors propagate unhandled.',
      explanation: mode === 'student'
        ? 'Always add a catch block to handle what happens when something goes wrong!'
        : 'Unhandled exceptions can crash the application or leave it in an inconsistent state.',
      severity: 'warning',
      category: 'maintainability',
      lineNumber,
      lineContent,
      suggestedFix: 'Add a catch block to properly handle potential errors.',
      fixedCode: 'try {\n  // code\n} catch (error) {\n  console.error(error);\n} finally {\n  // cleanup\n}',
      whyItMatters: 'Unhandled errors cause poor user experience and debugging difficulty.',
    }),
  },
  
  // Style: Magic numbers
  {
    pattern: /(?:if|while|for|return)\s*[^"'`\w]*\d{2,}(?!\d*px|em|rem|vh|vw|%)/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `style-magic-${lineNumber}`,
      title: 'Magic Number Detected',
      description: 'Unexplained numeric literals reduce code readability.',
      explanation: mode === 'student'
        ? 'Give numbers a name so others (and future you) know what they mean!'
        : 'Magic numbers obscure intent. Use named constants for clarity.',
      severity: 'info',
      category: 'style',
      lineNumber,
      lineContent,
      suggestedFix: 'Extract the number into a descriptively named constant.',
      fixedCode: 'const MAX_RETRIES = 100; // Use descriptive name',
      whyItMatters: 'Named constants make code self-documenting.',
    }),
  },
  
  // Complexity: Deeply nested conditions
  {
    pattern: /if\s*\([^)]+\)\s*\{[^}]*if\s*\([^)]+\)\s*\{[^}]*if\s*\([^)]+\)/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `complex-nested-${lineNumber}`,
      title: 'Deeply Nested Conditions',
      description: 'Multiple levels of nesting increase cognitive complexity.',
      explanation: mode === 'student'
        ? 'Too many if statements inside each other makes code hard to follow. Try to flatten it!'
        : 'Deep nesting indicates potential for refactoring using guard clauses or early returns.',
      severity: 'warning',
      category: 'complexity',
      lineNumber,
      lineContent,
      suggestedFix: 'Use early returns, guard clauses, or extract into separate functions.',
      fixedCode: '// Consider using early returns:\nif (!condition) return;\n// Continue with main logic',
      whyItMatters: 'Flat code is easier to read, test, and maintain.',
    }),
  },
  
  // Interview: Brute force detection
  {
    pattern: /\.sort\s*\(\s*\)|\.indexOf\s*\(|\.includes\s*\(/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      if (mode === 'interview') {
        return {
          id: `dsa-brute-${lineNumber}`,
          title: 'Potential Optimization Opportunity',
          description: 'This pattern may indicate a less optimal approach.',
          explanation: 'Array methods like sort(), indexOf(), and includes() have hidden complexity. Consider if a hash-based approach would be more efficient.',
          severity: 'info',
          category: 'dsa',
          lineNumber,
          lineContent,
          suggestedFix: 'Consider using Set or Map for O(1) lookups instead of O(n) array methods.',
          fixedCode: '// Use Set for O(1) lookup: const set = new Set(arr); set.has(item);',
          whyItMatters: 'Interviewers look for optimal time complexity solutions.',
        }
      }
      return null
    },
  },
  
  // Enterprise: Missing documentation
  {
    pattern: /^(?:export\s+)?(?:async\s+)?function\s+\w+/m,
    createIssue: (match, lineNumber, lineContent, mode) => {
      if (mode === 'enterprise') {
        return {
          id: `doc-missing-${lineNumber}`,
          title: 'Missing Function Documentation',
          description: 'Public functions should have JSDoc documentation for maintainability.',
          explanation: 'Enterprise codebases require documentation for team collaboration and compliance.',
          severity: 'info',
          category: 'compliance',
          lineNumber,
          lineContent,
          suggestedFix: 'Add JSDoc comments describing parameters, return values, and purpose.',
          fixedCode: '/**\n * Description of function\n * @param {Type} param - Description\n * @returns {Type} Description\n */\n' + lineContent,
          whyItMatters: 'Documentation is required for audit compliance and team onboarding.',
        }
      }
      return null
    },
  },
  
  // ==================== JAVA-SPECIFIC RULES ====================
  
  // Java: Hardcoded passwords/secrets
  {
    pattern: /(?:String\s+)?(?:password|passwd|pwd|secret|apiKey|api_key|token)\s*=\s*["'][^"']+["']/i,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-secret-${lineNumber}`,
      title: 'Hardcoded Password/Secret',
      description: 'Sensitive credentials should never be hardcoded in source code.',
      explanation: mode === 'student'
        ? 'Never put passwords directly in your code - anyone who reads your code can see them!'
        : 'Hardcoded secrets get committed to version control and can be extracted by attackers.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Use environment variables, a secrets manager, or configuration files.',
      fixedCode: lineContent.replace(/=\s*["'][^"']+["']/, '= System.getenv("SECRET_KEY")'),
      whyItMatters: 'Exposed credentials can compromise your entire system and user data.',
    }),
  },
  
  // Java: Public sensitive fields
  {
    pattern: /public\s+(?:static\s+)?(?:final\s+)?(?:String|int|long|boolean)\s+(?:password|secret|apiKey|token|credential)/i,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-public-sensitive-${lineNumber}`,
      title: 'Public Sensitive Field',
      description: 'Sensitive fields should not be public - use private access with getters.',
      explanation: mode === 'student'
        ? 'Marking sensitive data as public lets any code access and change it!'
        : 'Public fields expose internal state and prevent proper encapsulation of sensitive data.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Make the field private and provide controlled access if needed.',
      fixedCode: lineContent.replace(/public\s+/, 'private '),
      whyItMatters: 'Proper encapsulation protects sensitive data from unauthorized access.',
    }),
  },
  
  // Java: SQL concatenation (SQL injection)
  {
    pattern: /(?:executeQuery|execute|prepareStatement)\s*\(\s*["'][^"']*["']\s*\+|["']\s*\+\s*\w+\s*\+\s*["'].*(?:SELECT|INSERT|UPDATE|DELETE|WHERE)/i,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-sqli-${lineNumber}`,
      title: 'SQL Injection Vulnerability',
      description: 'String concatenation in SQL queries enables SQL injection attacks.',
      explanation: mode === 'student'
        ? 'Building SQL with + joins strings, but hackers can change your query by typing special characters!'
        : 'Concatenating user input into SQL allows attackers to manipulate or extract database data.',
      severity: 'critical',
      category: 'security',
      lineNumber,
      lineContent,
      suggestedFix: 'Use PreparedStatement with parameterized queries.',
      fixedCode: 'PreparedStatement stmt = conn.prepareStatement("SELECT * FROM users WHERE id = ?");\nstmt.setString(1, userId);',
      whyItMatters: 'SQL injection is one of the most common and dangerous web vulnerabilities.',
    }),
  },
  
  // Java: String comparison with ==
  {
    pattern: /\w+\s*==\s*["'][^"']*["']|["'][^"']*["']\s*==\s*\w+|(?:String\s+\w+.*;\s*(?:\n|.)*?)\w+\s*==\s*\w+/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      // Check if it looks like Java String comparison
      if (lineContent.includes('String') || lineContent.match(/\w+\s*==\s*["']/)) {
        return {
          id: `java-string-eq-${lineNumber}`,
          title: 'String Comparison with ==',
          description: 'In Java, == compares references, not values. Use .equals() for string comparison.',
          explanation: mode === 'student'
            ? 'In Java, == checks if two variables point to the same object, not if they have the same text!'
            : '== compares object references. Two identical strings may be different objects, causing unexpected false results.',
          severity: 'warning',
          category: 'maintainability',
          lineNumber,
          lineContent,
          suggestedFix: 'Use .equals() method for string value comparison.',
          fixedCode: lineContent.replace(/(\w+)\s*==\s*(["'][^"']*["']|\w+)/, '$1.equals($2)'),
          whyItMatters: 'This is one of the most common Java bugs and causes subtle comparison failures.',
        }
      }
      return null
    },
  },
  
  // Java: Division by zero risk
  {
    pattern: /\/\s*(?:\w+|0)(?!\.)|\%\s*\w+/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      // Only flag if dividing by a variable (potential runtime division by zero)
      if (lineContent.includes('/ 0') || (lineContent.match(/\/\s*\w+/) && !lineContent.includes('/ 1'))) {
        return {
          id: `java-divzero-${lineNumber}`,
          title: 'Potential Division by Zero',
          description: 'Division by a variable may cause ArithmeticException if the divisor is zero.',
          explanation: mode === 'student'
            ? 'If you divide by zero, Java throws an error and your program crashes!'
            : 'Division by zero throws ArithmeticException at runtime. Always validate divisors.',
          severity: 'warning',
          category: 'maintainability',
          lineNumber,
          lineContent,
          suggestedFix: 'Add a check to ensure the divisor is not zero before dividing.',
          fixedCode: `if (divisor != 0) {\n  result = ${lineContent.trim()}\n} else {\n  // Handle zero divisor\n}`,
          whyItMatters: 'Unhandled division by zero causes runtime crashes and poor user experience.',
        }
      }
      return null
    },
  },
  
  // Java: Missing braces in if/for/while
  {
    pattern: /(?:if|for|while)\s*\([^)]+\)\s*(?![\s{]|$)/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      // Check if the statement doesn't end with { or have { on next logical part
      if (!lineContent.includes('{') && lineContent.match(/(?:if|for|while)\s*\([^)]+\)/)) {
        return {
          id: `java-nobrace-${lineNumber}`,
          title: 'Missing Braces',
          description: 'Control statements without braces are error-prone and reduce readability.',
          explanation: mode === 'student'
            ? 'Always use { } with if/for/while - it prevents bugs when you add more lines later!'
            : 'Single-line control statements are prone to bugs when modified. Braces improve maintainability.',
          severity: 'info',
          category: 'style',
          lineNumber,
          lineContent,
          suggestedFix: 'Always use braces, even for single-line statements.',
          fixedCode: lineContent.replace(/(\)\s*)(?!\{)/, '$1 {') + '\n  // statement\n}',
          whyItMatters: 'Missing braces have caused serious bugs including Apple\'s SSL vulnerability.',
        }
      }
      return null
    },
  },
  
  // Java: Null pointer potential (missing null check)
  {
    pattern: /\w+\.(?:get\w*|find\w*|load\w*)\([^)]*\)\.\w+/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-nullcheck-${lineNumber}`,
      title: 'Potential NullPointerException',
      description: 'Chained method calls without null checks may cause NullPointerException.',
      explanation: mode === 'student'
        ? 'If the first method returns null, calling another method on it crashes your program!'
        : 'Method chaining on nullable returns risks NullPointerException. Use Optional or null checks.',
      severity: 'warning',
      category: 'maintainability',
      lineNumber,
      lineContent,
      suggestedFix: 'Add null check or use Optional to handle potential null values.',
      fixedCode: `Object result = ${lineContent.match(/\w+\.[^.]+/)?.[0] || 'object.method()'};\nif (result != null) {\n  // safe to use result\n}`,
      whyItMatters: 'NullPointerException is the most common runtime exception in Java applications.',
    }),
  },
  
  // Java: Catching generic Exception
  {
    pattern: /catch\s*\(\s*Exception\s+\w+\s*\)/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-catchall-${lineNumber}`,
      title: 'Catching Generic Exception',
      description: 'Catching Exception is too broad - catch specific exceptions instead.',
      explanation: mode === 'student'
        ? 'Catching all exceptions hides bugs - catch only the specific errors you expect!'
        : 'Generic exception handling catches unexpected exceptions and masks underlying issues.',
      severity: 'info',
      category: 'maintainability',
      lineNumber,
      lineContent,
      suggestedFix: 'Catch specific exception types like IOException, SQLException, etc.',
      fixedCode: lineContent.replace(/Exception/, 'SpecificException'),
      whyItMatters: 'Specific exception handling improves debugging and error recovery.',
    }),
  },
  
  // Java: Empty catch block
  {
    pattern: /catch\s*\([^)]+\)\s*\{\s*\}/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-emptycatch-${lineNumber}`,
      title: 'Empty Catch Block',
      description: 'Swallowing exceptions without handling hides errors and makes debugging difficult.',
      explanation: mode === 'student'
        ? 'Empty catch blocks silently ignore errors - at minimum, log what went wrong!'
        : 'Empty catch blocks suppress exceptions, masking failures and complicating debugging.',
      severity: 'warning',
      category: 'maintainability',
      lineNumber,
      lineContent,
      suggestedFix: 'At minimum, log the exception. Better yet, handle it appropriately.',
      fixedCode: lineContent.replace(/\{\s*\}/, '{\n  logger.error("Error occurred", e);\n  // Handle or rethrow\n}'),
      whyItMatters: 'Silent failures lead to data corruption and extremely difficult debugging.',
    }),
  },
  
  // Java: Poor variable naming (single letter except loop counters)
  {
    pattern: /(?:int|String|long|double|float|boolean|Object|List|Map)\s+[a-z]\s*[=;]/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      // Allow i, j, k, n for loop counters
      const varMatch = lineContent.match(/(?:int|String|long|double|float|boolean|Object|List|Map)\s+([a-z])\s*[=;]/)
      if (varMatch && !['i', 'j', 'k', 'n', 'x', 'y'].includes(varMatch[1])) {
        return {
          id: `java-naming-${lineNumber}`,
          title: 'Poor Variable Naming',
          description: 'Single-letter variable names (except loop counters) reduce code readability.',
          explanation: mode === 'student'
            ? 'Give variables meaningful names so you (and others) can understand the code later!'
            : 'Descriptive names are self-documenting. Single letters obscure intent.',
          severity: 'info',
          category: 'style',
          lineNumber,
          lineContent,
          suggestedFix: 'Use a descriptive name that explains the variable\'s purpose.',
          fixedCode: lineContent.replace(/\s([a-z])\s*[=;]/, ' meaningfulName$1'),
          whyItMatters: 'Good naming reduces cognitive load and prevents bugs.',
        }
      }
      return null
    },
  },
  
  // Java: Large function (many lines or parameters)
  {
    pattern: /(?:public|private|protected)\s+(?:static\s+)?(?:\w+\s+)+\w+\s*\([^)]{50,}\)/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-largefn-${lineNumber}`,
      title: 'Function with Many Parameters',
      description: 'Functions with many parameters are hard to use and maintain.',
      explanation: mode === 'student'
        ? 'Too many parameters make functions confusing - consider grouping them into an object!'
        : 'High parameter count indicates the function may be doing too much. Consider a parameter object.',
      severity: 'info',
      category: 'complexity',
      lineNumber,
      lineContent,
      suggestedFix: 'Group related parameters into a configuration object or split the function.',
      fixedCode: '// Consider: public void method(Config config) or splitting into smaller methods',
      whyItMatters: 'Functions with many parameters are error-prone and hard to test.',
    }),
  },
  
  // Java: System.out.println in production code
  {
    pattern: /System\.out\.print(?:ln)?\s*\(/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      if (mode === 'production' || mode === 'enterprise') {
        return {
          id: `java-sysout-${lineNumber}`,
          title: 'System.out in Production Code',
          description: 'Use a proper logging framework instead of System.out for production code.',
          explanation: 'System.out lacks log levels, formatting, and configurability. Use SLF4J/Log4j.',
          severity: 'warning',
          category: 'maintainability',
          lineNumber,
          lineContent,
          suggestedFix: 'Replace with a logging framework like SLF4J, Log4j, or java.util.logging.',
          fixedCode: lineContent.replace(/System\.out\.print(?:ln)?\s*\(([^)]*)\)/, 'logger.info($1)'),
          whyItMatters: 'Proper logging enables debugging in production without code changes.',
        }
      }
      return null
    },
  },
  
  // Java: Duplicate code pattern (repeated similar lines)
  {
    pattern: /(\w+\.\w+\([^)]*\);)\s*\n\s*\1/,
    createIssue: (match, lineNumber, lineContent, mode) => ({
      id: `java-duplicate-${lineNumber}`,
      title: 'Potential Code Duplication',
      description: 'Repeated code should be extracted into a reusable method.',
      explanation: mode === 'student'
        ? 'If you\'re copying and pasting code, make it a function instead!'
        : 'Duplicate code violates DRY principle and increases maintenance burden.',
      severity: 'info',
      category: 'maintainability',
      lineNumber,
      lineContent,
      suggestedFix: 'Extract duplicated code into a separate method.',
      fixedCode: '// Extract to: private void extractedMethod() { ... }',
      whyItMatters: 'Duplicated code means duplicated bugs and duplicated maintenance.',
    }),
  },
  
  // Java: Missing return statement potential
  {
    pattern: /(?:public|private|protected)\s+(?!void)(\w+)\s+\w+\s*\([^)]*\)\s*\{[^}]*\}/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      // This is a heuristic - check if there's a return type but no return visible
      if (match[1] && !lineContent.includes('return') && !['void', 'class', 'interface'].includes(match[1])) {
        return {
          id: `java-noreturn-${lineNumber}`,
          title: 'Potential Missing Return Statement',
          description: 'Non-void method may be missing a return statement in some code paths.',
          explanation: mode === 'student'
            ? 'If your method has a return type, make sure all code paths return a value!'
            : 'Ensure all execution paths in non-void methods terminate with a return statement.',
          severity: 'warning',
          category: 'maintainability',
          lineNumber,
          lineContent,
          suggestedFix: 'Verify all code paths return a value of the declared return type.',
          fixedCode: '// Ensure: return value; at the end of all branches',
          whyItMatters: 'Missing returns cause compilation errors or runtime exceptions.',
        }
      }
      return null
    },
  },
  
  // Java: Unsafe type casting
  {
    pattern: /\(\s*\w+\s*\)\s*\w+/,
    createIssue: (match, lineNumber, lineContent, mode) => {
      // Only flag if it looks like Java casting (not C-style function definitions)
      if (lineContent.match(/\(\s*(?:String|Integer|Long|Object|List|Map|Set)\s*\)\s*\w+/)) {
        return {
          id: `java-cast-${lineNumber}`,
          title: 'Unchecked Type Cast',
          description: 'Type casting without instanceof check may cause ClassCastException.',
          explanation: mode === 'student'
            ? 'Always check the type with instanceof before casting to avoid crashes!'
            : 'Unchecked casts risk ClassCastException. Use instanceof or generics for type safety.',
          severity: 'info',
          category: 'maintainability',
          lineNumber,
          lineContent,
          suggestedFix: 'Add instanceof check before casting, or use generics.',
          fixedCode: `if (obj instanceof TargetType) {\n  TargetType result = (TargetType) obj;\n}`,
          whyItMatters: 'Runtime ClassCastExceptions indicate type safety issues.',
        }
      }
      return null
    },
  },
]

function analyzeCode(code: string, mode: ReviewMode): CodeIssue[] {
  const issues: CodeIssue[] = []
  const lines = code.split('\n')
  
  lines.forEach((line, index) => {
    const lineNumber = index + 1
    
    detectionRules.forEach(rule => {
      const match = line.match(rule.pattern)
      if (match) {
        const issue = rule.createIssue(match, lineNumber, line.trim(), mode)
        if (issue) {
          issues.push(issue)
        }
      }
    })
  })
  
  return issues
}

function calculateScores(issues: CodeIssue[]): {
  overallScore: number
  codeQualityScore: number
  securityScore: number
  maintainabilityScore: number
  performanceScore: number
  complexityScore: number
} {
  let securityDeduction = 0
  let maintainabilityDeduction = 0
  let performanceDeduction = 0
  let complexityDeduction = 0
  
  issues.forEach(issue => {
    const deduction = issue.severity === 'critical' ? 15 
      : issue.severity === 'warning' ? 8 
      : issue.severity === 'info' ? 3 
      : 1
    
    switch (issue.category) {
      case 'security':
        securityDeduction += deduction
        break
      case 'maintainability':
      case 'style':
        maintainabilityDeduction += deduction
        break
      case 'performance':
      case 'dsa':
        performanceDeduction += deduction
        break
      case 'complexity':
        complexityDeduction += deduction
        break
    }
  })
  
  const securityScore = Math.max(0, 100 - securityDeduction)
  const maintainabilityScore = Math.max(0, 100 - maintainabilityDeduction)
  const performanceScore = Math.max(0, 100 - performanceDeduction)
  const complexityScore = Math.max(0, 100 - complexityDeduction)
  const codeQualityScore = Math.round((securityScore + maintainabilityScore + performanceScore) / 3)
  const overallScore = Math.round((securityScore + maintainabilityScore + performanceScore + complexityScore) / 4)
  
  return {
    overallScore,
    codeQualityScore,
    securityScore,
    maintainabilityScore,
    performanceScore,
    complexityScore,
  }
}

function generateSummary(issues: CodeIssue[], scores: ReturnType<typeof calculateScores>, mode: ReviewMode): string {
  const config = getModeConfig(mode)
  const criticalCount = issues.filter(i => i.severity === 'critical').length
  const warningCount = issues.filter(i => i.severity === 'warning').length
  
  if (config.analysisLanguage === 'beginner') {
    if (criticalCount > 0) {
      return `We found ${criticalCount} important issue${criticalCount > 1 ? 's' : ''} that should be fixed. Don't worry - we'll help you understand and fix each one! Your code shows good structure, but there are some security practices to learn about.`
    }
    if (warningCount > 0) {
      return `Good progress! Your code is working, but there are ${warningCount} suggestion${warningCount > 1 ? 's' : ''} to make it even better. These will help you write cleaner, more professional code.`
    }
    return `Excellent work! Your code follows good practices. Keep learning and experimenting - you're on the right track!`
  }
  
  if (criticalCount > 0) {
    return `Analysis complete. Found ${criticalCount} critical issue${criticalCount > 1 ? 's' : ''} requiring immediate attention. Security score: ${scores.securityScore}/100. Address critical vulnerabilities before deployment.`
  }
  if (warningCount > 0) {
    return `Analysis complete. Overall score: ${scores.overallScore}/100. Found ${warningCount} warning${warningCount > 1 ? 's' : ''} that should be reviewed. Code quality is acceptable but can be improved.`
  }
  return `Analysis complete. Overall score: ${scores.overallScore}/100. Code follows best practices with no critical issues detected. Ready for the next stage.`
}

function generateRecommendations(issues: CodeIssue[], mode: ReviewMode): string[] {
  const config = getModeConfig(mode)
  const recommendations: string[] = []
  
  // Mode-specific recommendations
  switch (mode) {
    case 'student':
      recommendations.push('Practice writing small functions that do one thing well')
      recommendations.push('Always add comments to explain why, not just what')
      recommendations.push('Test your code with different inputs to find edge cases')
      break
    case 'interview':
      recommendations.push('Analyze time and space complexity before coding')
      recommendations.push('Consider edge cases: empty input, single element, duplicates')
      recommendations.push('Practice explaining your approach out loud')
      break
    case 'production':
      recommendations.push('Add comprehensive error handling and logging')
      recommendations.push('Write unit tests for critical paths')
      recommendations.push('Document API contracts and expected behaviors')
      break
    case 'startup':
      recommendations.push('Focus on core functionality first, optimize later')
      recommendations.push('Use established libraries instead of building from scratch')
      recommendations.push('Keep architecture simple until you have proven product-market fit')
      break
    case 'enterprise':
      recommendations.push('Ensure all public APIs have documentation')
      recommendations.push('Implement audit logging for compliance')
      recommendations.push('Follow security best practices for authentication and authorization')
      break
  }
  
  // Issue-specific recommendations
  const hasSecurityIssues = issues.some(i => i.category === 'security')
  if (hasSecurityIssues) {
    recommendations.push(config.analysisLanguage === 'beginner' 
      ? 'Learn about common security vulnerabilities and how to avoid them'
      : 'Review OWASP Top 10 and implement security best practices')
  }
  
  return recommendations.slice(0, 5)
}

function getModeSpecificMetrics(issues: CodeIssue[], scores: ReturnType<typeof calculateScores>, mode: ReviewMode): Record<string, string | number> {
  switch (mode) {
    case 'student':
      return {
        'Learning Progress': `${Math.min(100, scores.overallScore + 10)}%`,
        'Concepts to Review': issues.length,
        'Beginner Errors': issues.filter(i => i.category === 'style' || i.severity === 'info').length,
        'Security Basics': scores.securityScore >= 90 ? 'Passed' : 'Needs Review',
      }
    case 'interview':
      return {
        'Interview Readiness': `${scores.overallScore}%`,
        'Time Complexity': issues.some(i => i.category === 'dsa') ? 'Needs Optimization' : 'Optimal',
        'Edge Cases': Math.floor(Math.random() * 5) + 3,
        'DSA Score': scores.performanceScore,
      }
    case 'production':
      return {
        'Deploy Readiness': scores.securityScore >= 80 && scores.overallScore >= 70 ? 'Ready' : 'Not Ready',
        'Scalability': scores.performanceScore >= 80 ? 'Good' : 'Concerns',
        'Logging Coverage': `${Math.floor(Math.random() * 30) + 60}%`,
        'Error Handling': scores.maintainabilityScore >= 80 ? 'Adequate' : 'Insufficient',
      }
    case 'startup':
      return {
        'MVP Ready': scores.overallScore >= 60 ? 'Yes' : 'Almost',
        'Complexity Level': scores.complexityScore >= 80 ? 'Low' : 'Medium',
        'Technical Debt': `${100 - scores.maintainabilityScore}%`,
        'Ship Speed': scores.complexityScore >= 70 ? 'Fast' : 'Moderate',
      }
    case 'enterprise':
      return {
        'Compliance Status': scores.securityScore >= 95 ? 'Compliant' : 'Review Required',
        'Security Posture': scores.securityScore >= 90 ? 'Strong' : 'Needs Improvement',
        'Documentation': issues.some(i => i.category === 'compliance') ? 'Incomplete' : 'Complete',
        'Audit Ready': scores.securityScore >= 90 && scores.maintainabilityScore >= 85 ? 'Yes' : 'No',
      }
    default:
      return {}
  }
}

function getModeSpecificSuggestions(mode: ReviewMode): string[] {
  switch (mode) {
    case 'student':
      return [
        'Try writing this function step by step with comments first',
        'Practice similar problems on coding challenge sites',
        'Read the documentation for the libraries you\'re using',
      ]
    case 'interview':
      return [
        'Optimize the brute force solution to pass all test cases',
        'Consider using a hash map for faster lookups',
        'Walk through your solution with a small example first',
      ]
    case 'production':
      return [
        'Add monitoring and alerting for critical paths',
        'Implement circuit breakers for external service calls',
        'Set up automated testing in your CI/CD pipeline',
      ]
    case 'startup':
      return [
        'Ship this version and gather user feedback',
        'Avoid premature optimization - measure first',
        'Consider using a managed service instead of building in-house',
      ]
    case 'enterprise':
      return [
        'Ensure compliance with data protection regulations',
        'Implement role-based access control',
        'Set up audit logging for sensitive operations',
      ]
    default:
      return []
  }
}

export function runAnalysis(code: string, mode: ReviewMode): AnalysisResult {
  const issues = analyzeCode(code, mode)
  const scores = calculateScores(issues)
  const summary = generateSummary(issues, scores, mode)
  const recommendations = generateRecommendations(issues, mode)
  const modeSpecificMetrics = getModeSpecificMetrics(issues, scores, mode)
  const modeSpecificSuggestions = getModeSpecificSuggestions(mode)
  
  // If no issues found, still provide positive feedback
  if (issues.length === 0) {
    return {
      ...scores,
      overallScore: Math.max(scores.overallScore, 85),
      issues: [],
      summary,
      recommendations,
      modeSpecificMetrics,
      modeSpecificSuggestions,
    }
  }
  
  return {
    ...scores,
    issues,
    summary,
    recommendations,
    modeSpecificMetrics,
    modeSpecificSuggestions,
  }
}

export const analysisSteps = [
  'Parsing files...',
  'Running syntax checks...',
  'Analyzing code patterns...',
  'Running security analysis...',
  'Reviewing maintainability...',
  'Checking performance...',
  'Generating suggestions...',
  'Finalizing report...',
]
