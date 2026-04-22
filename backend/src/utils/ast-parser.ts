import * as ts from 'typescript';

export interface ASTAnalysis {
  functions: string[];
  classes: string[];
  variables: string[];
  imports: string[];
  complexity: number;
  linesOfCode: number;
}

export const parseAST = (code: string, fileName: string = 'temp.ts'): ASTAnalysis => {
  const sourceFile = ts.createSourceFile(fileName, code, ts.ScriptTarget.Latest, true);

  const analysis: ASTAnalysis = {
    functions: [],
    classes: [],
    variables: [],
    imports: [],
    complexity: 0,
    linesOfCode: code.split('\n').length,
  };

  const visit = (node: ts.Node) => {
    if (ts.isFunctionDeclaration(node) && node.name) {
      analysis.functions.push(node.name.text);
      analysis.complexity++;
    } else if (ts.isClassDeclaration(node) && node.name) {
      analysis.classes.push(node.name.text);
    } else if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
      analysis.variables.push(node.name.text);
    } else if (ts.isImportDeclaration(node)) {
      analysis.imports.push(node.moduleSpecifier.getText());
    }

    // Basic complexity estimation (if/switch/for/while)
    if (
      ts.isIfStatement(node) ||
      ts.isForStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isWhileStatement(node) ||
      ts.isCaseClause(node)
    ) {
      analysis.complexity++;
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return analysis;
};
