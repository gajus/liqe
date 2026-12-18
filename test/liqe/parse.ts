/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { SyntaxError } from '../../src/errors';
import { parse } from '../../src/parse';
import { type TagToken } from '../../src/types';
import test from 'ava';

const testQuery = (t, expectedAst) => {
  const ast = parse(t.title);

  t.deepEqual(ast, expectedAst);
};

test('error describes offset', (t) => {
  const error = t.throws<SyntaxError>(() => {
    parse('foo &');
  })!;

  t.true(error instanceof SyntaxError);
  t.is(error.offset, 4);
  t.is(error.line, 1);
  t.is(error.column, 5);
});

test('a regex body ends at its closing slash', (t) => {
  // Read as the single regex /foo\/ bar/ before, which matched neither term the query names.
  t.throws(() => {
    parse('name:/foo/ bar/');
  });
});

test('empty query', (t) => {
  t.deepEqual(parse(''), {
    location: {
      end: 0,
      start: 0,
    },
    type: 'EmptyExpression',
  });
});

test('empty query (whitespace)', (t) => {
  t.deepEqual(parse('  '), {
    location: {
      end: 0,
      start: 0,
    },
    type: 'EmptyExpression',
  });
});

test('()', testQuery, {
  expression: {
    location: {
      end: 1,
      start: 1,
    },
    type: 'EmptyExpression',
  },
  location: {
    end: 2,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('( )', testQuery, {
  expression: {
    location: {
      end: 1,
      start: 1,
    },
    type: 'EmptyExpression',
  },
  location: {
    end: 3,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('foo:', testQuery, {
  expression: {
    location: {
      end: 4,
      start: 4,
    },
    type: 'EmptyExpression',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 4,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo', testQuery, {
  expression: {
    location: {
      end: 3,
      start: 0,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'foo',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 3,
    start: 0,
  },
  type: 'Tag',
} satisfies TagToken);

test('foo123', testQuery, {
  expression: {
    location: {
      end: 6,
      start: 0,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'foo123',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 6,
    start: 0,
  },
  type: 'Tag',
});

test('1st', testQuery, {
  expression: {
    location: {
      end: 3,
      start: 0,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: '1st',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 3,
    start: 0,
  },
  type: 'Tag',
});

test('测试', testQuery, {
  expression: {
    location: {
      end: 2,
      start: 0,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: '测试',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 2,
    start: 0,
  },
  type: 'Tag',
});

test('foo with whitespace at the start', (t) => {
  t.deepEqual(parse(' foo'), {
    expression: {
      location: {
        end: 4,
        start: 1,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'foo',
    },
    field: {
      type: 'ImplicitField',
    },
    location: {
      end: 4,
      start: 1,
    },
    type: 'Tag',
  });
});

test('foo with whitespace at the end', (t) => {
  t.deepEqual(parse('foo '), {
    expression: {
      location: {
        end: 3,
        start: 0,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'foo',
    },
    field: {
      type: 'ImplicitField',
    },
    location: {
      end: 3,
      start: 0,
    },
    type: 'Tag',
  });
});

test('(foo)', testQuery, {
  expression: {
    expression: {
      location: {
        end: 4,
        start: 1,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'foo',
    },
    field: {
      type: 'ImplicitField',
    },
    location: {
      end: 4,
      start: 1,
    },
    type: 'Tag',
  },
  location: {
    end: 5,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('foo bar', testQuery, {
  left: {
    expression: {
      location: {
        end: 3,
        start: 0,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'foo',
    },
    field: {
      type: 'ImplicitField',
    },
    location: {
      end: 3,
      start: 0,
    },
    type: 'Tag',
  },
  location: {
    end: 7,
    start: 0,
  },
  operator: {
    operator: 'AND',
    type: 'ImplicitBooleanOperator',
  },
  right: {
    expression: {
      location: {
        end: 7,
        start: 4,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      type: 'ImplicitField',
    },
    location: {
      end: 7,
      start: 4,
    },
    type: 'Tag',
  },
  type: 'LogicalExpression',
});

test('foo_bar', testQuery, {
  expression: {
    location: {
      end: 7,
      start: 0,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'foo_bar',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 7,
    start: 0,
  },
  type: 'Tag',
});

test('"foo"', testQuery, {
  expression: {
    location: {
      end: 5,
      start: 0,
    },
    quoted: true,
    quotes: 'double',
    type: 'LiteralExpression',
    value: 'foo',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 5,
    start: 0,
  },
  type: 'Tag',
});

test("'foo'", testQuery, {
  expression: {
    location: {
      end: 5,
      start: 0,
    },
    quoted: true,
    quotes: 'single',
    type: 'LiteralExpression',
    value: 'foo',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 5,
    start: 0,
  },
  type: 'Tag',
});

test('/foo/', testQuery, {
  expression: {
    location: {
      end: 5,
      start: 0,
    },
    type: 'RegexExpression',
    value: '/foo/',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 5,
    start: 0,
  },
  type: 'Tag',
});

test('/foo/ui', testQuery, {
  expression: {
    location: {
      end: 7,
      start: 0,
    },
    type: 'RegexExpression',
    value: '/foo/ui',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 7,
    start: 0,
  },
  type: 'Tag',
});

test('/\\s/', testQuery, {
  expression: {
    location: {
      end: 4,
      start: 0,
    },
    type: 'RegexExpression',
    value: '/\\s/',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 4,
    start: 0,
  },
  type: 'Tag',
});

test('path:/^C:\\\\test.*/', testQuery, {
  expression: {
    location: {
      end: 18,
      start: 5,
    },
    type: 'RegexExpression',
    value: '/^C:\\\\test.*/',
  },
  field: {
    location: {
      end: 4,
      start: 0,
    },
    name: 'path',
    path: ['path'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 18,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 4,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('path:/^C:\\\\test\\\\/', testQuery, {
  expression: {
    location: {
      end: 18,
      start: 5,
    },
    type: 'RegexExpression',
    value: '/^C:\\\\test\\\\/',
  },
  field: {
    location: {
      end: 4,
      start: 0,
    },
    name: 'path',
    path: ['path'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 18,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 4,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:/a\\\\\\b/', testQuery, {
  expression: {
    location: {
      end: 11,
      start: 4,
    },
    type: 'RegexExpression',
    value: '/a\\\\\\b/',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 11,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test(
  '/[^.:@\\s](?:[^:@\\s]*[^.:@\\s])?@[^.@\\s]+(?:\\.[^.@\\s]+)*/',
  testQuery,
  {
    expression: {
      location: {
        end: 55,
        start: 0,
      },
      type: 'RegexExpression',
      value: '/[^.:@\\s](?:[^:@\\s]*[^.:@\\s])?@[^.@\\s]+(?:\\.[^.@\\s]+)*/',
    },
    field: {
      type: 'ImplicitField',
    },
    location: {
      end: 55,
      start: 0,
    },
    type: 'Tag',
  },
);

test('foo:bar', testQuery, {
  expression: {
    location: {
      end: 7,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'bar',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 7,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:b', testQuery, {
  expression: {
    location: {
      end: 5,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'b',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 5,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:bar@baz.com', testQuery, {
  expression: {
    location: {
      end: 15,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'bar@baz.com',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 15,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:bar123', testQuery, {
  expression: {
    location: {
      end: 10,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'bar123',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 10,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('position:1st', testQuery, {
  expression: {
    location: {
      end: 12,
      start: 9,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: '1st',
  },
  field: {
    location: {
      end: 8,
      start: 0,
    },
    name: 'position',
    path: ['position'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 12,
    start: 0,
  },
  operator: {
    location: {
      end: 9,
      start: 8,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:测试', testQuery, {
  expression: {
    location: {
      end: 6,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: '测试',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 6,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

// https://github.com/gajus/liqe/issues/18
// https://github.com/gajus/liqe/issues/19
test.skip('foo: bar', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 5,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'bar',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 8,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:123', testQuery, {
  expression: {
    location: {
      end: 7,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 123,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 7,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:=123', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 5,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 123,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 8,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 3,
    },
    operator: ':=',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

// https://github.com/gajus/liqe/issues/18
// https://github.com/gajus/liqe/issues/19
test.skip('foo:= 123', testQuery, {
  expression: {
    location: {
      end: 9,
      start: 6,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 123,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 9,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 3,
    },
    operator: ':=',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:=-123', testQuery, {
  expression: {
    location: {
      end: 9,
      start: 5,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: -123,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 9,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 3,
    },
    operator: ':=',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:=123.4', testQuery, {
  expression: {
    location: {
      end: 10,
      start: 5,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 123.4,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 10,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 3,
    },
    operator: ':=',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:1.50', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 1.5,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 8,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:>=123', testQuery, {
  expression: {
    location: {
      end: 9,
      start: 6,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 123,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 9,
    start: 0,
  },
  operator: {
    location: {
      end: 6,
      start: 3,
    },
    operator: ':>=',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:true', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: true,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 8,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:false', testQuery, {
  expression: {
    location: {
      end: 9,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: false,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 9,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:null', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 4,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: null,
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 8,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo.bar:baz', testQuery, {
  expression: {
    location: {
      end: 11,
      start: 8,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'baz',
  },
  field: {
    location: {
      end: 7,
      start: 0,
    },
    name: 'foo.bar',
    path: ['foo', 'bar'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 11,
    start: 0,
  },
  operator: {
    location: {
      end: 8,
      start: 7,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo_bar:baz', testQuery, {
  expression: {
    location: {
      end: 11,
      start: 8,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'baz',
  },
  field: {
    location: {
      end: 7,
      start: 0,
    },
    name: 'foo_bar',
    path: ['foo_bar'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 11,
    start: 0,
  },
  operator: {
    location: {
      end: 8,
      start: 7,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('$foo:baz', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 5,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'baz',
  },
  field: {
    location: {
      end: 4,
      start: 0,
    },
    name: '$foo',
    path: ['$foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 8,
    start: 0,
  },
  operator: {
    location: {
      end: 5,
      start: 4,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('"foo bar":baz', testQuery, {
  expression: {
    location: {
      end: 13,
      start: 10,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'baz',
  },
  field: {
    location: {
      end: 9,
      start: 0,
    },
    name: 'foo bar',
    path: ['foo bar'],
    quoted: true,
    quotes: 'double',
    type: 'Field',
  },
  location: {
    end: 13,
    start: 0,
  },
  operator: {
    location: {
      end: 10,
      start: 9,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test("'foo bar':baz", testQuery, {
  expression: {
    location: {
      end: 13,
      start: 10,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 'baz',
  },
  field: {
    location: {
      end: 9,
      start: 0,
    },
    name: 'foo bar',
    path: ['foo bar'],
    quoted: true,
    quotes: 'single',
    type: 'Field',
  },
  location: {
    end: 13,
    start: 0,
  },
  operator: {
    location: {
      end: 10,
      start: 9,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:"bar"', testQuery, {
  expression: {
    location: {
      end: 9,
      start: 4,
    },
    quoted: true,
    quotes: 'double',
    type: 'LiteralExpression',
    value: 'bar',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 9,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test("foo:'bar'", testQuery, {
  expression: {
    location: {
      end: 9,
      start: 4,
    },
    quoted: true,
    quotes: 'single',
    type: 'LiteralExpression',
    value: 'bar',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 9,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('foo:bar baz:qux', testQuery, {
  left: {
    expression: {
      location: {
        end: 7,
        start: 4,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 3,
        start: 0,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 7,
      start: 0,
    },
    operator: {
      location: {
        end: 4,
        start: 3,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  location: {
    end: 15,
    start: 0,
  },
  operator: {
    operator: 'AND',
    type: 'ImplicitBooleanOperator',
  },
  right: {
    expression: {
      location: {
        end: 15,
        start: 12,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'qux',
    },
    field: {
      location: {
        end: 11,
        start: 8,
      },
      name: 'baz',
      path: ['baz'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 15,
      start: 8,
    },
    operator: {
      location: {
        end: 12,
        start: 11,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  type: 'LogicalExpression',
});

test('foo:bar AND baz:qux', testQuery, {
  left: {
    expression: {
      location: {
        end: 7,
        start: 4,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 3,
        start: 0,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 7,
      start: 0,
    },
    operator: {
      location: {
        end: 4,
        start: 3,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  location: {
    end: 19,
    start: 0,
  },
  operator: {
    location: {
      end: 11,
      start: 8,
    },
    operator: 'AND',
    type: 'BooleanOperator',
  },
  right: {
    expression: {
      location: {
        end: 19,
        start: 16,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'qux',
    },
    field: {
      location: {
        end: 15,
        start: 12,
      },
      name: 'baz',
      path: ['baz'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 19,
      start: 12,
    },
    operator: {
      location: {
        end: 16,
        start: 15,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  type: 'LogicalExpression',
});

test('(foo:bar) AND (baz:qux)', testQuery, {
  left: {
    expression: {
      expression: {
        location: {
          end: 8,
          start: 5,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'bar',
      },
      field: {
        location: {
          end: 4,
          start: 1,
        },
        name: 'foo',
        path: ['foo'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 8,
        start: 1,
      },
      operator: {
        location: {
          end: 5,
          start: 4,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 9,
      start: 0,
    },
    type: 'ParenthesizedExpression',
  },
  location: {
    end: 23,
    start: 0,
  },
  operator: {
    location: {
      end: 13,
      start: 10,
    },
    operator: 'AND',
    type: 'BooleanOperator',
  },
  right: {
    expression: {
      expression: {
        location: {
          end: 22,
          start: 19,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'qux',
      },
      field: {
        location: {
          end: 18,
          start: 15,
        },
        name: 'baz',
        path: ['baz'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 22,
        start: 15,
      },
      operator: {
        location: {
          end: 19,
          start: 18,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 23,
      start: 14,
    },
    type: 'ParenthesizedExpression',
  },
  type: 'LogicalExpression',
});

test('(foo:bar AND baz:qux)', testQuery, {
  expression: {
    left: {
      expression: {
        location: {
          end: 8,
          start: 5,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'bar',
      },
      field: {
        location: {
          end: 4,
          start: 1,
        },
        name: 'foo',
        path: ['foo'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 8,
        start: 1,
      },
      operator: {
        location: {
          end: 5,
          start: 4,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 20,
      start: 1,
    },
    operator: {
      location: {
        end: 12,
        start: 9,
      },
      operator: 'AND',
      type: 'BooleanOperator',
    },
    right: {
      expression: {
        location: {
          end: 20,
          start: 17,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'qux',
      },
      field: {
        location: {
          end: 16,
          start: 13,
        },
        name: 'baz',
        path: ['baz'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 20,
        start: 13,
      },
      operator: {
        location: {
          end: 17,
          start: 16,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    type: 'LogicalExpression',
  },
  location: {
    end: 21,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('NOT foo:bar', testQuery, {
  location: {
    end: 11,
    start: 0,
  },
  operand: {
    expression: {
      location: {
        end: 11,
        start: 8,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 7,
        start: 4,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 11,
      start: 4,
    },
    operator: {
      location: {
        end: 8,
        start: 7,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  operator: 'NOT',
  type: 'UnaryOperator',
});

test('-foo:bar', testQuery, {
  location: {
    end: 8,
    start: 0,
  },
  operand: {
    expression: {
      location: {
        end: 8,
        start: 5,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 4,
        start: 1,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 8,
      start: 1,
    },
    operator: {
      location: {
        end: 5,
        start: 4,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  operator: '-',
  type: 'UnaryOperator',
});

test('NOT (foo:bar)', testQuery, {
  location: {
    end: 13,
    start: 0,
  },
  operand: {
    expression: {
      expression: {
        location: {
          end: 12,
          start: 9,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'bar',
      },
      field: {
        location: {
          end: 8,
          start: 5,
        },
        name: 'foo',
        path: ['foo'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 12,
        start: 5,
      },
      operator: {
        location: {
          end: 9,
          start: 8,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 13,
      start: 4,
    },
    type: 'ParenthesizedExpression',
  },
  operator: 'NOT',
  type: 'UnaryOperator',
});

test('NOT (foo:bar AND baz:qux)', testQuery, {
  location: {
    end: 25,
    start: 0,
  },
  operand: {
    expression: {
      left: {
        expression: {
          location: {
            end: 12,
            start: 9,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'bar',
        },
        field: {
          location: {
            end: 8,
            start: 5,
          },
          name: 'foo',
          path: ['foo'],
          quoted: false,
          type: 'Field',
        },
        location: {
          end: 12,
          start: 5,
        },
        operator: {
          location: {
            end: 9,
            start: 8,
          },
          operator: ':',
          type: 'ComparisonOperator',
        },
        type: 'Tag',
      },
      location: {
        end: 24,
        start: 5,
      },
      operator: {
        location: {
          end: 16,
          start: 13,
        },
        operator: 'AND',
        type: 'BooleanOperator',
      },
      right: {
        expression: {
          location: {
            end: 24,
            start: 21,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'qux',
        },
        field: {
          location: {
            end: 20,
            start: 17,
          },
          name: 'baz',
          path: ['baz'],
          quoted: false,
          type: 'Field',
        },
        location: {
          end: 24,
          start: 17,
        },
        operator: {
          location: {
            end: 21,
            start: 20,
          },
          operator: ':',
          type: 'ComparisonOperator',
        },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: {
      end: 25,
      start: 4,
    },
    type: 'ParenthesizedExpression',
  },
  operator: 'NOT',
  type: 'UnaryOperator',
});

test('foo:bar AND NOT baz:qux', testQuery, {
  left: {
    expression: {
      location: {
        end: 7,
        start: 4,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 3,
        start: 0,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 7,
      start: 0,
    },
    operator: {
      location: {
        end: 4,
        start: 3,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  location: {
    end: 23,
    start: 0,
  },
  operator: {
    location: {
      end: 11,
      start: 8,
    },
    operator: 'AND',
    type: 'BooleanOperator',
  },
  right: {
    location: {
      end: 23,
      start: 12,
    },
    operand: {
      expression: {
        location: {
          end: 23,
          start: 20,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'qux',
      },
      field: {
        location: {
          end: 19,
          start: 16,
        },
        name: 'baz',
        path: ['baz'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 23,
        start: 16,
      },
      operator: {
        location: {
          end: 20,
          start: 19,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    operator: 'NOT',
    type: 'UnaryOperator',
  },
  type: 'LogicalExpression',
});

test('foo:bar AND baz:qux AND quuz:corge', testQuery, {
  left: {
    left: {
      expression: {
        location: {
          end: 7,
          start: 4,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'bar',
      },
      field: {
        location: {
          end: 3,
          start: 0,
        },
        name: 'foo',
        path: ['foo'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 7,
        start: 0,
      },
      operator: {
        location: {
          end: 4,
          start: 3,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 19,
      start: 0,
    },
    operator: {
      location: {
        end: 11,
        start: 8,
      },
      operator: 'AND',
      type: 'BooleanOperator',
    },
    right: {
      expression: {
        location: {
          end: 19,
          start: 16,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'qux',
      },
      field: {
        location: {
          end: 15,
          start: 12,
        },
        name: 'baz',
        path: ['baz'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 19,
        start: 12,
      },
      operator: {
        location: {
          end: 16,
          start: 15,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    type: 'LogicalExpression',
  },
  location: {
    end: 34,
    start: 0,
  },
  operator: {
    location: {
      end: 23,
      start: 20,
    },
    operator: 'AND',
    type: 'BooleanOperator',
  },
  right: {
    expression: {
      location: {
        end: 34,
        start: 29,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'corge',
    },
    field: {
      location: {
        end: 28,
        start: 24,
      },
      name: 'quuz',
      path: ['quuz'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 34,
      start: 24,
    },
    operator: {
      location: {
        end: 29,
        start: 28,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  type: 'LogicalExpression',
});

test('(foo:bar)', testQuery, {
  expression: {
    expression: {
      location: {
        end: 8,
        start: 5,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 4,
        start: 1,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 8,
      start: 1,
    },
    operator: {
      location: {
        end: 5,
        start: 4,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  location: {
    end: 9,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('((foo:bar))', testQuery, {
  expression: {
    expression: {
      expression: {
        location: {
          end: 9,
          start: 6,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'bar',
      },
      field: {
        location: {
          end: 5,
          start: 2,
        },
        name: 'foo',
        path: ['foo'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 9,
        start: 2,
      },
      operator: {
        location: {
          end: 6,
          start: 5,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 10,
      start: 1,
    },
    type: 'ParenthesizedExpression',
  },
  location: {
    end: 11,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('( foo:bar )', testQuery, {
  expression: {
    expression: {
      location: {
        end: 9,
        start: 6,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 5,
        start: 2,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 9,
      start: 2,
    },
    operator: {
      location: {
        end: 6,
        start: 5,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  location: {
    end: 11,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('(foo:bar OR baz:qux)', testQuery, {
  expression: {
    left: {
      expression: {
        location: {
          end: 8,
          start: 5,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'bar',
      },
      field: {
        location: {
          end: 4,
          start: 1,
        },
        name: 'foo',
        path: ['foo'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 8,
        start: 1,
      },
      operator: {
        location: {
          end: 5,
          start: 4,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    location: {
      end: 19,
      start: 1,
    },
    operator: {
      location: {
        end: 11,
        start: 9,
      },
      operator: 'OR',
      type: 'BooleanOperator',
    },
    right: {
      expression: {
        location: {
          end: 19,
          start: 16,
        },
        quoted: false,
        type: 'LiteralExpression',
        value: 'qux',
      },
      field: {
        location: {
          end: 15,
          start: 12,
        },
        name: 'baz',
        path: ['baz'],
        quoted: false,
        type: 'Field',
      },
      location: {
        end: 19,
        start: 12,
      },
      operator: {
        location: {
          end: 16,
          start: 15,
        },
        operator: ':',
        type: 'ComparisonOperator',
      },
      type: 'Tag',
    },
    type: 'LogicalExpression',
  },
  location: {
    end: 20,
    start: 0,
  },
  type: 'ParenthesizedExpression',
});

test('foo:bar OR (baz:qux OR quuz:corge)', testQuery, {
  left: {
    expression: {
      location: {
        end: 7,
        start: 4,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 3,
        start: 0,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 7,
      start: 0,
    },
    operator: {
      location: {
        end: 4,
        start: 3,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  location: {
    end: 34,
    start: 0,
  },
  operator: {
    location: {
      end: 10,
      start: 8,
    },
    operator: 'OR',
    type: 'BooleanOperator',
  },
  right: {
    expression: {
      left: {
        expression: {
          location: {
            end: 19,
            start: 16,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'qux',
        },
        field: {
          location: {
            end: 15,
            start: 12,
          },
          name: 'baz',
          path: ['baz'],
          quoted: false,
          type: 'Field',
        },
        location: {
          end: 19,
          start: 12,
        },
        operator: {
          location: {
            end: 16,
            start: 15,
          },
          operator: ':',
          type: 'ComparisonOperator',
        },
        type: 'Tag',
      },
      location: {
        end: 33,
        start: 12,
      },
      operator: {
        location: {
          end: 22,
          start: 20,
        },
        operator: 'OR',
        type: 'BooleanOperator',
      },
      right: {
        expression: {
          location: {
            end: 33,
            start: 28,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'corge',
        },
        field: {
          location: {
            end: 27,
            start: 23,
          },
          name: 'quuz',
          path: ['quuz'],
          quoted: false,
          type: 'Field',
        },
        location: {
          end: 33,
          start: 23,
        },
        operator: {
          location: {
            end: 28,
            start: 27,
          },
          operator: ':',
          type: 'ComparisonOperator',
        },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: {
      end: 34,
      start: 11,
    },
    type: 'ParenthesizedExpression',
  },
  type: 'LogicalExpression',
});

test('(foo:bar OR baz:qux) OR quuz:corge', testQuery, {
  left: {
    expression: {
      left: {
        expression: {
          location: {
            end: 8,
            start: 5,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'bar',
        },
        field: {
          location: {
            end: 4,
            start: 1,
          },
          name: 'foo',
          path: ['foo'],
          quoted: false,
          type: 'Field',
        },
        location: {
          end: 8,
          start: 1,
        },
        operator: {
          location: {
            end: 5,
            start: 4,
          },
          operator: ':',
          type: 'ComparisonOperator',
        },
        type: 'Tag',
      },
      location: {
        end: 19,
        start: 1,
      },
      operator: {
        location: {
          end: 11,
          start: 9,
        },
        operator: 'OR',
        type: 'BooleanOperator',
      },
      right: {
        expression: {
          location: {
            end: 19,
            start: 16,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'qux',
        },
        field: {
          location: {
            end: 15,
            start: 12,
          },
          name: 'baz',
          path: ['baz'],
          quoted: false,
          type: 'Field',
        },
        location: {
          end: 19,
          start: 12,
        },
        operator: {
          location: {
            end: 16,
            start: 15,
          },
          operator: ':',
          type: 'ComparisonOperator',
        },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: {
      end: 20,
      start: 0,
    },
    type: 'ParenthesizedExpression',
  },
  location: {
    end: 34,
    start: 0,
  },
  operator: {
    location: {
      end: 23,
      start: 21,
    },
    operator: 'OR',
    type: 'BooleanOperator',
  },
  right: {
    expression: {
      location: {
        end: 34,
        start: 29,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'corge',
    },
    field: {
      location: {
        end: 28,
        start: 24,
      },
      name: 'quuz',
      path: ['quuz'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 34,
      start: 24,
    },
    operator: {
      location: {
        end: 29,
        start: 28,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  type: 'LogicalExpression',
});

test('[1 TO 2]', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 0,
    },
    range: {
      max: 2,
      maxInclusive: true,
      min: 1,
      minInclusive: true,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 8,
    start: 0,
  },
  type: 'Tag',
});

test('foo:[1 TO 2]', testQuery, {
  expression: {
    location: {
      end: 12,
      start: 4,
    },
    range: {
      max: 2,
      maxInclusive: true,
      min: 1,
      minInclusive: true,
    },
    type: 'RangeExpression',
  },
  field: {
    location: {
      end: 3,
      start: 0,
    },
    name: 'foo',
    path: ['foo'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 12,
    start: 0,
  },
  operator: {
    location: {
      end: 4,
      start: 3,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('{1 TO 2]', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 0,
    },
    range: {
      max: 2,
      maxInclusive: true,
      min: 1,
      minInclusive: false,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 8,
    start: 0,
  },
  type: 'Tag',
});

test('[1 TO 2}', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 0,
    },
    range: {
      max: 2,
      maxInclusive: false,
      min: 1,
      minInclusive: true,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 8,
    start: 0,
  },
  type: 'Tag',
});

test('{1 TO 2}', testQuery, {
  expression: {
    location: {
      end: 8,
      start: 0,
    },
    range: {
      max: 2,
      maxInclusive: false,
      min: 1,
      minInclusive: false,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 8,
    start: 0,
  },
  type: 'Tag',
});

test('["2020-01-01" TO "2020-12-31"]', testQuery, {
  expression: {
    location: {
      end: 30,
      start: 0,
    },
    range: {
      max: '2020-12-31',
      maxInclusive: true,
      min: '2020-01-01',
      minInclusive: true,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 30,
    start: 0,
  },
  type: 'Tag',
});

test('{"2020-01-01" TO "2020-12-31"}', testQuery, {
  expression: {
    location: {
      end: 30,
      start: 0,
    },
    range: {
      max: '2020-12-31',
      maxInclusive: false,
      min: '2020-01-01',
      minInclusive: false,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 30,
    start: 0,
  },
  type: 'Tag',
});

test("['2020-01-01' TO '2020-12-31']", testQuery, {
  expression: {
    location: {
      end: 30,
      start: 0,
    },
    range: {
      max: '2020-12-31',
      maxInclusive: true,
      min: '2020-01-01',
      minInclusive: true,
    },
    type: 'RangeExpression',
  },
  field: {
    type: 'ImplicitField',
  },
  location: {
    end: 30,
    start: 0,
  },
  type: 'Tag',
});

test('( foo OR bar AND baz )', testQuery, {
  expression: {
    left: {
      left: {
        expression: {
          location: { end: 5, start: 2 },
          quoted: false,
          type: 'LiteralExpression',
          value: 'foo',
        },
        field: { type: 'ImplicitField' },
        location: { end: 5, start: 2 },
        type: 'Tag',
      },
      location: { end: 12, start: 2 },
      operator: {
        location: { end: 8, start: 6 },
        operator: 'OR',
        type: 'BooleanOperator',
      },
      right: {
        expression: {
          location: { end: 12, start: 9 },
          quoted: false,
          type: 'LiteralExpression',
          value: 'bar',
        },
        field: { type: 'ImplicitField' },
        location: { end: 12, start: 9 },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: { end: 20, start: 2 },
    operator: {
      location: { end: 16, start: 13 },
      operator: 'AND',
      type: 'BooleanOperator',
    },
    right: {
      expression: {
        location: { end: 20, start: 17 },
        quoted: false,
        type: 'LiteralExpression',
        value: 'baz',
      },
      field: { type: 'ImplicitField' },
      location: { end: 20, start: 17 },
      type: 'Tag',
    },
    type: 'LogicalExpression',
  },
  location: { end: 22, start: 0 },
  type: 'ParenthesizedExpression',
});

test('attrs.user-id:12345', testQuery, {
  expression: {
    location: {
      end: 19,
      start: 14,
    },
    quoted: false,
    type: 'LiteralExpression',
    value: 12_345,
  },
  field: {
    location: {
      end: 13,
      start: 0,
    },
    name: 'attrs.user-id',
    path: ['attrs', 'user-id'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 19,
    start: 0,
  },
  operator: {
    location: {
      end: 14,
      start: 13,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('+(a b)', testQuery, {
  location: {
    end: 6,
    start: 0,
  },
  operand: {
    expression: {
      left: {
        expression: {
          location: {
            end: 3,
            start: 2,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'a',
        },
        field: {
          type: 'ImplicitField',
        },
        location: {
          end: 3,
          start: 2,
        },
        type: 'Tag',
      },
      location: {
        end: 5,
        start: 2,
      },
      operator: {
        operator: 'AND',
        type: 'ImplicitBooleanOperator',
      },
      right: {
        expression: {
          location: {
            end: 5,
            start: 4,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'b',
        },
        field: {
          type: 'ImplicitField',
        },
        location: {
          end: 5,
          start: 4,
        },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: {
      end: 6,
      start: 1,
    },
    type: 'ParenthesizedExpression',
  },
  operator: '+',
  type: 'UnaryOperator',
});

test('-(a b)', testQuery, {
  location: {
    end: 6,
    start: 0,
  },
  operand: {
    expression: {
      left: {
        expression: {
          location: {
            end: 3,
            start: 2,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'a',
        },
        field: {
          type: 'ImplicitField',
        },
        location: {
          end: 3,
          start: 2,
        },
        type: 'Tag',
      },
      location: {
        end: 5,
        start: 2,
      },
      operator: {
        operator: 'AND',
        type: 'ImplicitBooleanOperator',
      },
      right: {
        expression: {
          location: {
            end: 5,
            start: 4,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'b',
        },
        field: {
          type: 'ImplicitField',
        },
        location: {
          end: 5,
          start: 4,
        },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: {
      end: 6,
      start: 1,
    },
    type: 'ParenthesizedExpression',
  },
  operator: '-',
  type: 'UnaryOperator',
});

test('c:(a b)', testQuery, {
  expression: {
    expression: {
      left: {
        expression: {
          location: {
            end: 4,
            start: 3,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'a',
        },
        field: {
          type: 'ImplicitField',
        },
        location: {
          end: 4,
          start: 3,
        },
        type: 'Tag',
      },
      location: {
        end: 6,
        start: 3,
      },
      operator: {
        operator: 'AND',
        type: 'ImplicitBooleanOperator',
      },
      right: {
        expression: {
          location: {
            end: 6,
            start: 5,
          },
          quoted: false,
          type: 'LiteralExpression',
          value: 'b',
        },
        field: {
          type: 'ImplicitField',
        },
        location: {
          end: 6,
          start: 5,
        },
        type: 'Tag',
      },
      type: 'LogicalExpression',
    },
    location: {
      end: 7,
      start: 2,
    },
    type: 'ParenthesizedExpression',
  },
  field: {
    location: {
      end: 1,
      start: 0,
    },
    name: 'c',
    path: ['c'],
    quoted: false,
    type: 'Field',
  },
  location: {
    end: 7,
    start: 0,
  },
  operator: {
    location: {
      end: 2,
      start: 1,
    },
    operator: ':',
    type: 'ComparisonOperator',
  },
  type: 'Tag',
});

test('+c:(a b)', testQuery, {
  location: {
    end: 8,
    start: 0,
  },
  operand: {
    expression: {
      expression: {
        left: {
          expression: {
            location: {
              end: 5,
              start: 4,
            },
            quoted: false,
            type: 'LiteralExpression',
            value: 'a',
          },
          field: {
            type: 'ImplicitField',
          },
          location: {
            end: 5,
            start: 4,
          },
          type: 'Tag',
        },
        location: {
          end: 7,
          start: 4,
        },
        operator: {
          operator: 'AND',
          type: 'ImplicitBooleanOperator',
        },
        right: {
          expression: {
            location: {
              end: 7,
              start: 6,
            },
            quoted: false,
            type: 'LiteralExpression',
            value: 'b',
          },
          field: {
            type: 'ImplicitField',
          },
          location: {
            end: 7,
            start: 6,
          },
          type: 'Tag',
        },
        type: 'LogicalExpression',
      },
      location: {
        end: 8,
        start: 3,
      },
      type: 'ParenthesizedExpression',
    },
    field: {
      location: {
        end: 2,
        start: 1,
      },
      name: 'c',
      path: ['c'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 8,
      start: 1,
    },
    operator: {
      location: {
        end: 3,
        start: 2,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  operator: '+',
  type: 'UnaryOperator',
});

test('-c:(a b)', testQuery, {
  location: {
    end: 8,
    start: 0,
  },
  operand: {
    expression: {
      expression: {
        left: {
          expression: {
            location: {
              end: 5,
              start: 4,
            },
            quoted: false,
            type: 'LiteralExpression',
            value: 'a',
          },
          field: {
            type: 'ImplicitField',
          },
          location: {
            end: 5,
            start: 4,
          },
          type: 'Tag',
        },
        location: {
          end: 7,
          start: 4,
        },
        operator: {
          operator: 'AND',
          type: 'ImplicitBooleanOperator',
        },
        right: {
          expression: {
            location: {
              end: 7,
              start: 6,
            },
            quoted: false,
            type: 'LiteralExpression',
            value: 'b',
          },
          field: {
            type: 'ImplicitField',
          },
          location: {
            end: 7,
            start: 6,
          },
          type: 'Tag',
        },
        type: 'LogicalExpression',
      },
      location: {
        end: 8,
        start: 3,
      },
      type: 'ParenthesizedExpression',
    },
    field: {
      location: {
        end: 2,
        start: 1,
      },
      name: 'c',
      path: ['c'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 8,
      start: 1,
    },
    operator: {
      location: {
        end: 3,
        start: 2,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  operator: '-',
  type: 'UnaryOperator',
});

test('+foo:bar', testQuery, {
  location: {
    end: 8,
    start: 0,
  },
  operand: {
    expression: {
      location: {
        end: 8,
        start: 5,
      },
      quoted: false,
      type: 'LiteralExpression',
      value: 'bar',
    },
    field: {
      location: {
        end: 4,
        start: 1,
      },
      name: 'foo',
      path: ['foo'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 8,
      start: 1,
    },
    operator: {
      location: {
        end: 5,
        start: 4,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  operator: '+',
  type: 'UnaryOperator',
});

test('NOT c:(a b)', testQuery, {
  location: {
    end: 11,
    start: 0,
  },
  operand: {
    expression: {
      expression: {
        left: {
          expression: {
            location: {
              end: 8,
              start: 7,
            },
            quoted: false,
            type: 'LiteralExpression',
            value: 'a',
          },
          field: {
            type: 'ImplicitField',
          },
          location: {
            end: 8,
            start: 7,
          },
          type: 'Tag',
        },
        location: {
          end: 10,
          start: 7,
        },
        operator: {
          operator: 'AND',
          type: 'ImplicitBooleanOperator',
        },
        right: {
          expression: {
            location: {
              end: 10,
              start: 9,
            },
            quoted: false,
            type: 'LiteralExpression',
            value: 'b',
          },
          field: {
            type: 'ImplicitField',
          },
          location: {
            end: 10,
            start: 9,
          },
          type: 'Tag',
        },
        type: 'LogicalExpression',
      },
      location: {
        end: 11,
        start: 6,
      },
      type: 'ParenthesizedExpression',
    },
    field: {
      location: {
        end: 5,
        start: 4,
      },
      name: 'c',
      path: ['c'],
      quoted: false,
      type: 'Field',
    },
    location: {
      end: 11,
      start: 4,
    },
    operator: {
      location: {
        end: 6,
        start: 5,
      },
      operator: ':',
      type: 'ComparisonOperator',
    },
    type: 'Tag',
  },
  operator: 'NOT',
  type: 'UnaryOperator',
});
