import { parse } from '../../src/parse';
import { test as liqeTest } from '../../src/test';
import test from 'ava';

test('one-sided ranges search nested fields and array elements', (t) => {
  const subject = { a: { b: [10, null, 5] }, other: 1 };

  t.true(liqeTest(parse('a.b:[* TO 5]'), subject));
  t.false(liqeTest(parse('a.b:[* TO 5}'), subject));
  t.true(liqeTest(parse('[* TO 5}'), subject));
});

test('returns true if subject matches the query', (t) => {
  t.true(
    liqeTest(parse('david'), {
      height: 180,
      name: 'david',
    }),
  );
});

test('returns false if subject does not match the query', (t) => {
  t.false(
    liqeTest(parse('mike'), {
      height: 180,
      name: 'david',
    }),
  );
});
