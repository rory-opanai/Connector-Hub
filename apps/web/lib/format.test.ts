import { describe, expect, it } from 'vitest';
import { humanizeSlug } from './format';

describe('humanizeSlug', () => {
  it('converts dashes to spaces', () => {
    expect(humanizeSlug('salesforce-demo')).toBe('salesforce demo');
  });
});
