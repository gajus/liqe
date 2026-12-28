import { assertSupportedRange } from './assertSupportedRange';
import { createStringTest } from './createStringTest';
import { testComparisonRange } from './testComparisonRange';
import { testRange } from './testRange';
import {
  type InternalHighlight,
  type InternalTest,
  type LiqeQuery,
} from './types';

const createValueTest = (ast: LiqeQuery): InternalTest => {
  if (ast.type !== 'Tag') {
    throw new Error('Expected a tag expression.');
  }

  const { expression } = ast;

  if (expression.type === 'RangeExpression') {
    assertSupportedRange(expression.range);

    return (value) => {
      return testRange(value, expression.range);
    };
  }

  if (expression.type === 'EmptyExpression') {
    return () => {
      return false;
    };
  }

  const expressionValue = expression.value;

  // The parser keeps integers too long for a number as unquoted text.
  const longInteger =
    expression.type === 'LiteralExpression' &&
    !expression.quoted &&
    /^-?\d+$/u.test(String(expressionValue))
      ? Number(expressionValue)
      : null;

  if (ast.operator && ast.operator.operator !== ':') {
    const operator = ast.operator;

    const comparisonValue = longInteger ?? expressionValue;

    if (typeof comparisonValue !== 'number') {
      throw new TypeError('Expected a number.');
    }

    return (value) => {
      if (typeof value !== 'number') {
        return false;
      }

      return testComparisonRange(comparisonValue, value, operator.operator);
    };
  } else if (typeof expressionValue === 'boolean') {
    return (value) => {
      return value === expressionValue;
    };
  } else if (expressionValue === null) {
    return (value) => {
      return value === null;
    };
  } else {
    const testString = createStringTest({}, ast);

    return (value) => {
      if (longInteger !== null && typeof value === 'number') {
        return testString(String(value)) || value === longInteger;
      }

      return testString(String(value));
    };
  }
};

const testValue = (
  ast: LiqeQuery,
  value: unknown,
  resultFast: boolean,
  path: readonly string[],
  highlights: InternalHighlight[],
) => {
  if (Array.isArray(value)) {
    let foundMatch = false;
    let index = 0;

    for (const item of value) {
      if (
        testValue(ast, item, resultFast, [...path, String(index++)], highlights)
      ) {
        if (resultFast) {
          return true;
        }

        foundMatch = true;
      }
    }

    return foundMatch;
  } else if (typeof value === 'object' && value !== null) {
    let foundMatch = false;

    for (const key in value) {
      if (testValue(ast, value[key], resultFast, [...path, key], highlights)) {
        if (resultFast) {
          return true;
        }

        foundMatch = true;
      }
    }

    return foundMatch;
  }

  if (ast.type !== 'Tag') {
    throw new Error('Expected a tag expression.');
  }

  if (!ast.test) {
    throw new Error('Expected test to be defined.');
  }

  const result = ast.test(value);

  // A regex can match an empty string, e.g. `/^$/`.
  if (result || (result === '' && ast.expression.type === 'RegexExpression')) {
    highlights.push({
      ...(typeof result === 'string' && { keyword: result }),
      path: path.join('.'),
    });

    return true;
  }

  return Boolean(result);
};

const testField = <T extends Object>(
  row: T,
  ast: LiqeQuery,
  resultFast: boolean,
  path: readonly string[],
  highlights: InternalHighlight[],
): boolean => {
  if (ast.type !== 'Tag') {
    throw new Error('Expected a tag expression.');
  }

  if (!ast.test) {
    ast.test = createValueTest(ast);
  }

  if (ast.field.type === 'ImplicitField') {
    let foundMatch = false;

    for (const fieldName in row) {
      if (
        testValue(
          ast,
          row[fieldName],
          resultFast,
          [...path, fieldName],
          highlights,
        )
      ) {
        if (resultFast) {
          return true;
        }

        foundMatch = true;
      }
    }

    return foundMatch;
  }

  if (ast.field.name in row) {
    return testValue(ast, row[ast.field.name], resultFast, path, highlights);
  } else if (ast.getValue && ast.field.path) {
    return testValue(
      ast,
      ast.getValue(row),
      resultFast,
      ast.field.path,
      highlights,
    );
  } else if (ast.field.path) {
    let value = row;

    for (const key of ast.field.path) {
      if (typeof value !== 'object' || value === null) {
        return false;
      } else if (key in value) {
        value = value[key];
      } else {
        return false;
      }
    }

    return testValue(ast, value, resultFast, ast.field.path, highlights);
  } else {
    return false;
  }
};

export const internalFilter = <T extends Object>(
  ast: LiqeQuery,
  rows: readonly T[],
  resultFast: boolean = true,
  path: readonly string[] = [],
  highlights: InternalHighlight[] = [],
): readonly T[] => {
  if (ast.type === 'Tag') {
    return rows.filter((row) => {
      return testField(
        row,
        ast,
        resultFast,
        ast.field.type === 'ImplicitField' ? path : [...path, ast.field.name],
        highlights,
      );
    });
  }

  if (ast.type === 'UnaryOperator') {
    const excludedRows = new Set(
      internalFilter(ast.operand, rows, resultFast, path, []),
    );

    return rows.filter((row) => {
      return !excludedRows.has(row);
    });
  }

  if (ast.type === 'ParenthesizedExpression') {
    return internalFilter(ast.expression, rows, resultFast, path, highlights);
  }

  if (!ast.left) {
    throw new Error('Expected left to be defined.');
  }

  if (!ast.right) {
    throw new Error('Expected right to be defined.');
  }

  if (ast.type !== 'LogicalExpression') {
    throw new Error('Expected a tag expression.');
  }

  if (ast.operator.operator === 'OR') {
    const leftHighlights: InternalHighlight[] = [];
    const leftRows = internalFilter(
      ast.left,
      rows,
      resultFast,
      path,
      leftHighlights,
    );

    const rightHighlights: InternalHighlight[] = [];
    const rightRows = internalFilter(
      ast.right,
      rows,
      resultFast,
      path,
      rightHighlights,
    );

    if (leftRows.length > 0) {
      highlights.push(...leftHighlights);
    }

    if (rightRows.length > 0) {
      highlights.push(...rightHighlights);
    }

    return Array.from(new Set([...leftRows, ...rightRows]));
  } else if (ast.operator.operator === 'AND') {
    const leftHighlights: InternalHighlight[] = [];
    const leftRows = internalFilter(
      ast.left,
      rows,
      resultFast,
      path,
      leftHighlights,
    );

    const rightHighlights: InternalHighlight[] = [];
    const matchingRows = internalFilter(
      ast.right,
      leftRows,
      resultFast,
      path,
      rightHighlights,
    );

    if (matchingRows.length > 0) {
      highlights.push(...leftHighlights, ...rightHighlights);
    }

    return matchingRows;
  }

  throw new Error('Unexpected state.');
};
