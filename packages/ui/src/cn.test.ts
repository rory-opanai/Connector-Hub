import { describe, expect, it } from 'vitest';
import { cn } from './lib/cn';

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('a', 'b')).toBe('a b');
  });
});
