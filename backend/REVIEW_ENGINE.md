# CodeSage AI Review Engine - Technical Overview

## How AST Analysis Works
Our engine uses the **TypeScript Compiler API** to parse source code into an **Abstract Syntax Tree (AST)**. 
1. **Tokenization:** The scanner converts the raw code string into a stream of tokens.
2. **Parsing:** The parser organizes these tokens into a tree structure representing the logical hierarchy of the code (e.g., VariableDeclaration, FunctionDeclaration, IfStatement).
3. **Traversal:** Our `ast-parser.ts` utility traverses this tree using a recursive `visit` function to identify:
   - Function and Class names for naming convention analysis.
   - Branching nodes (if, for, while) to estimate cyclomatic complexity.
   - Import structures to analyze dependency depth.

## How Review Scores are Calculated
Review scores are generated through a hybrid approach combining **Static Analysis** and **AI Verification**:

1. **Static Metrics (30% weight):**
   - **Complexity Score:** Derived from the cyclomatic complexity of functions.
   - **Naming Score:** Calculated based on adherence to camelCase and length constraints.
   - **LOC Score:** Lines of code vs function density.

2. **AI Analysis (70% weight):**
   - The **Gemini 3.1 Pro** model analyzes the code logic, security vulnerabilities, and architectural patterns.
   - It assigns scores for Quality, Readability, Security, Maintainability, and Bug Probability.

3. **Final Score Invariant:**
   The final score is a weighted average where **Security** and **Core Quality** carry the most weight. `bugProbability` is inverted (Higher probability decreases the final score).

## Review Modes
- **Student Mode:** Soft feedback, focuses on "The Why".
- **Interview Mode:** Strict Big O analysis and edge-case detection.
- **Enterprise Mode:** Focuses on compliance, patterns, and security.
