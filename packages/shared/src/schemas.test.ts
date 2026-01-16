import { describe, expect, it } from 'vitest';
import { appSummarySchema } from './schemas';

describe('appSummarySchema', () => {
  it('accepts a minimal app summary', () => {
    const parsed = appSummarySchema.parse({
      id: '8b43a0d5-0f1a-4f9a-8ea5-1be8f3b3b2ac',
      name: 'Mock CRM',
      slug: 'mock-crm',
      description: 'Demo connector for CRM records.',
      tagline: 'Pipeline-ready mock data',
      category: 'Business',
      capabilities: ['reads', 'writes'],
      iconUrl: null,
      version: '0.1.0',
      previewManifest: null,
      isDemo: true
    });

    expect(parsed.slug).toBe('mock-crm');
  });
});
