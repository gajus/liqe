import { parse } from '../../src/parse';
import { serialize } from '../../src/serialize';
import test from 'ava';

const testQuery = (t) => {
  t.is(serialize(parse(t.title)), t.title);
};

test('empty query', (t) => {
  t.is(serialize(parse('')), '');
});

test('foo', testQuery);

test('()', testQuery);

test('( )', testQuery);

test('foo:', testQuery);

test('foo bar', testQuery);

test('foo AND bar [multiple spaces]', (t) => {
  t.is(serialize(parse('foo   AND   bar')), 'foo   AND   bar');
});

test('foo bar [multiple spaces]', (t) => {
  t.is(serialize(parse('foo   bar')), 'foo   bar');
});

test('foo_bar', testQuery);

test('"foo"', testQuery);

test("'foo'", testQuery);

test('/foo/', testQuery);

test('/foo/ui', testQuery);

test('/\\s/', testQuery);

test(
  '/[^.:@\\s](?:[^:@\\s]*[^.:@\\s])?@[^.@\\s]+(?:\\.[^.@\\s]+)*/',
  testQuery,
);

test('foo:bar', testQuery);

// https://github.com/gajus/liqe/issues/18
// https://github.com/gajus/liqe/issues/19
test.skip('foo: bar', testQuery);

test('foo:123', testQuery);

test('foo:=123', testQuery);

// https://github.com/gajus/liqe/issues/18
// https://github.com/gajus/liqe/issues/19
test.skip('foo:= 123', testQuery);

test('foo:=-123', testQuery);

test('foo:=123.4', testQuery);

// The parsed number is shorter than the source text, but the spacing must stay the same.
test('foo:1.0 bar', (t) => {
  t.is(serialize(parse('foo:1.0 bar')), 'foo:1 bar');
});

test('foo:007 AND bar', (t) => {
  t.is(serialize(parse('foo:007 AND bar')), 'foo:7 AND bar');
});

test('(foo:1.50)', (t) => {
  t.is(serialize(parse('(foo:1.50)')), '(foo:1.5)');
});

test('foo:>=123', testQuery);

test('foo:true', testQuery);

test('foo:false', testQuery);

test('foo:null', testQuery);

test('foo.bar:baz', testQuery);

test('foo_bar:baz', testQuery);

test('$foo:baz', testQuery);

test('"foo bar":baz', testQuery);

test("'foo bar':baz", testQuery);

test('foo:"bar"', testQuery);

test("foo:'bar'", testQuery);

test('foo:"bar \\"baz\\""', testQuery);

test("foo:'bar \\'baz\\''", testQuery);

test('foo:"bar \\\\ baz"', testQuery);

test('foo:"C:\\\\dir\\\\file"', testQuery);

test('foo:"bar\\nbaz"', testQuery);

test('"foo \\"bar\\"":baz', testQuery);

test("'foo \\'bar\\'':baz", testQuery);

test('bar:baz AND foo:"bar \\"baz\\""', testQuery);

test('foo:"bar \\"baz\\"" AND qux', testQuery);

test("foo:'bar \\'baz\\'' AND qux", testQuery);

test('"C:\\\\dir" OR qux', testQuery);

test('foo:"it\'s"', testQuery);

test('foo:\'say "hi"\'', testQuery);

test('foo:bar baz:qux', testQuery);

test('foo:bar AND baz:qux', testQuery);

test('(foo:bar AND baz:qux)', testQuery);

test('(foo:bar) AND (baz:qux)', testQuery);

test('NOT (foo:bar AND baz:qux)', testQuery);

test('NOT foo:bar', testQuery);

test('-foo:bar', testQuery);

test('NOT (foo:bar)', testQuery);

test('(foo:bar AND NOT baz:qux)', testQuery);

test('foo:bar AND baz:qux AND quuz:corge', testQuery);

test('((foo:bar AND baz:qux) AND quuz:corge)', testQuery);

test('(foo:bar)', testQuery);

test('((foo:bar))', testQuery);

test('( foo:bar )', testQuery);

test('( foo:bar ) [multiple spaces]', (t) => {
  t.is(serialize(parse('(   foo:bar   )')), '(   foo:bar   )');
});

test('(foo:bar OR baz:qux)', testQuery);

test('(foo:bar OR (baz:qux OR quuz:corge))', testQuery);

test('((foo:bar OR baz:qux) OR quuz:corge)', testQuery);

test('foo AND(bar) OR baz', testQuery);

test('foo OR( bar ) baz', testQuery);

test('[1 TO 2]', testQuery);

test('{1 TO 2]', testQuery);

test('[1 TO 2}', testQuery);

test('{1 TO 2}', testQuery);

test('foo:[1 TO 2]', testQuery);

test('foo:[* TO 1000]', testQuery);
test('foo:{* TO 1000}', testQuery);
test('foo:[* TO 1000}', testQuery);
test('foo:{* TO 1000]', testQuery);
test('foo:[1000 TO *]', testQuery);
test('foo:{1000 TO *}', testQuery);
test('foo:[* TO *]', testQuery);
test('foo:{* TO *}', testQuery);
test('foo:["*" TO *]', testQuery);
test('date:[* TO "2025-01-01"]', testQuery);
test('date:{"2025-01-01" TO *}', testQuery);
test('([* TO 0] OR foo:{0 TO *])', testQuery);

test('foo:[1 TO 2] AND bar:baz', testQuery);

test('foo:[1 TO 2] bar:baz', testQuery);

test('(foo:{1 TO 2})', testQuery);

test('( [1 TO 2] OR {3 TO 4} )', testQuery);

test('date:["2020-01-01" TO "2020-12-31"]', testQuery);

test('date:{"2020-01-01" TO "2020-12-31"] AND foo', testQuery);

test("date:['a' TO 'b'] (single quotes)", (t) => {
  t.is(serialize(parse("date:['a' TO 'b']")), 'date:["a" TO "b"]');
});
