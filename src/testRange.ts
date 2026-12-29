import { type Range } from './types';

export const testRange = (value: unknown, range: Range): boolean => {
  const { max, maxInclusive, min, minInclusive } = range;

  // With neither bound, test for an existing value at the current path.
  if (min === null && max === null) {
    return value !== null && value !== undefined;
  }

  // Compare strings lexically, without coercing between strings and numbers.
  if (
    (typeof value !== 'number' && typeof value !== 'string') ||
    (min !== null && typeof value !== typeof min) ||
    (max !== null && typeof value !== typeof max)
  ) {
    return false;
  }

  // NaN fails every comparison against a bound.
  return (
    (min === null || (minInclusive ? value >= min : value > min)) &&
    (max === null || (maxInclusive ? value <= max : value < max))
  );
};
