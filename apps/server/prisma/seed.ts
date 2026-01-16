import 'dotenv/config';
import { Prisma, PrismaClient, ToolContractKind, TenantPurpose } from '@prisma/client';
import { MockDatasetGenerator, type ToolContractSpec } from '../src/services/dataset-generator';

const prisma = new PrismaClient();

const demoApps = [
  {
    name: 'Salesforce (Demo)',
    slug: 'salesforce-demo',
    description: 'Mock CRM workflows, pipeline visibility, and lead enrichment for demo flows.',
    tagline: 'Pipeline health at a glance',
    category: 'Business',
    capabilities: ['reads', 'writes', 'sync'],
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968912.png',
    version: '0.1.0',
    privacyPolicyUrl: 'https://example.com/privacy',
    termsUrl: 'https://example.com/terms',
    websiteUrl: 'https://www.salesforce.com',
    previewManifest: {
      layout: 'triple',
      headline: 'Revive your pipeline in minutes',
      subheadline: 'AI-ready CRM views with deal momentum and next steps.',
      ctaLabel: 'View pipeline',
      cards: [
        { title: 'Pipeline Health', subtitle: 'Top 20 deals', metric: '84% on track', accent: '#f97316' },
        { title: 'Lead Hotlist', subtitle: 'New this week', metric: '32 prospects', accent: '#0ea5e9' },
        { title: 'At-Risk Deals', subtitle: 'Needs follow-up', metric: '7 deals', accent: '#ef4444' }
      ]
    },
    isDemo: true,
    internalNotes: 'Demo/mock connector — not affiliated with Salesforce.'
  },
  {
    name: 'Jira (Demo)',
    slug: 'jira-demo',
    description: 'Mock issue tracking for sprint planning, release readiness, and incident triage.',
    tagline: 'Ship with predictable velocity',
    category: 'Productivity',
    capabilities: ['reads', 'writes', 'automation'],
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968875.png',
    version: '0.1.0',
    privacyPolicyUrl: 'https://example.com/privacy',
    termsUrl: 'https://example.com/terms',
    websiteUrl: 'https://www.atlassian.com/software/jira',
    previewManifest: {
      layout: 'single',
      headline: 'Sprint control in a single view',
      subheadline: 'Track blockers, handoffs, and release confidence in real time.',
      ctaLabel: 'Open sprint',
      cards: [
        { title: 'Release Readiness', subtitle: 'Next milestone', metric: '92%', accent: '#22c55e' }
      ]
    },
    isDemo: true,
    internalNotes: 'Demo/mock connector — not affiliated with Atlassian.'
  },
  {
    name: 'Linear (Demo)',
    slug: 'linear-demo',
    description: 'Mock issue workspace with backlog triage, roadmap milestones, and engineering updates.',
    tagline: 'Plan and ship with clarity',
    category: 'Dev Tools',
    capabilities: ['reads', 'writes', 'automation'],
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968809.png',
    version: '0.1.0',
    privacyPolicyUrl: 'https://example.com/privacy',
    termsUrl: 'https://example.com/terms',
    websiteUrl: 'https://linear.app',
    previewManifest: {
      layout: 'triple',
      headline: 'Focus your roadmap execution',
      subheadline: 'Stay ahead of blockers and keep team velocity visible.',
      ctaLabel: 'Review roadmap',
      cards: [
        { title: 'Active Milestones', subtitle: 'Q1 goals', metric: '6 in flight', accent: '#6366f1' },
        { title: 'Engineering Pulse', subtitle: 'Last 7 days', metric: '+12% velocity', accent: '#14b8a6' },
        { title: 'Top Risks', subtitle: 'Requires focus', metric: '3 items', accent: '#f97316' }
      ]
    },
    isDemo: true,
    internalNotes: 'Demo/mock connector — not affiliated with Linear.'
  },
  {
    name: 'Airtable (Demo)',
    slug: 'airtable-demo',
    description: 'Mock data workflows with views, automations, and collaboration-ready records.',
    tagline: 'Structured data without the busywork',
    category: 'Productivity',
    capabilities: ['reads', 'writes', 'sync'],
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968705.png',
    version: '0.1.0',
    privacyPolicyUrl: 'https://example.com/privacy',
    termsUrl: 'https://example.com/terms',
    websiteUrl: 'https://airtable.com',
    previewManifest: {
      layout: 'single',
      headline: 'Design the perfect workflow table',
      subheadline: 'Automate handoffs with clean, structured records.',
      ctaLabel: 'Open base',
      cards: [
        { title: 'Automations', subtitle: 'Running now', metric: '11 active', accent: '#38bdf8' }
      ]
    },
    isDemo: true,
    internalNotes: 'Demo/mock connector — not affiliated with Airtable.'
  },
  {
    name: 'Zendesk (Demo)',
    slug: 'zendesk-demo',
    description: 'Mock support operations with ticket queues, SLAs, and priority routing.',
    tagline: 'Resolve every ticket faster',
    category: 'Business',
    capabilities: ['reads', 'writes', 'automation'],
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968896.png',
    version: '0.1.0',
    privacyPolicyUrl: 'https://example.com/privacy',
    termsUrl: 'https://example.com/terms',
    websiteUrl: 'https://www.zendesk.com',
    previewManifest: {
      layout: 'triple',
      headline: 'Support operations, under control',
      subheadline: 'Stay ahead of SLA breaches with AI-assisted triage.',
      ctaLabel: 'Open queue',
      cards: [
        { title: 'Open Tickets', subtitle: 'Last 24h', metric: '128', accent: '#0ea5e9' },
        { title: 'SLA Risk', subtitle: 'Needs attention', metric: '14', accent: '#f97316' },
        { title: 'CSAT Trend', subtitle: 'Last 7 days', metric: '4.8', accent: '#22c55e' }
      ]
    },
    isDemo: true,
    internalNotes: 'Demo/mock connector — not affiliated with Zendesk.'
  },
  {
    name: 'HubSpot (Demo)',
    slug: 'hubspot-demo',
    description: 'Mock growth operations with campaigns, lifecycle stages, and deal insights.',
    tagline: 'From lead to loyal customer',
    category: 'Business',
    capabilities: ['reads', 'writes', 'sync'],
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/5968/5968866.png',
    version: '0.1.0',
    privacyPolicyUrl: 'https://example.com/privacy',
    termsUrl: 'https://example.com/terms',
    websiteUrl: 'https://www.hubspot.com',
    previewManifest: {
      layout: 'single',
      headline: 'Align marketing + sales workflows',
      subheadline: 'Track pipeline movement with shared visibility.',
      ctaLabel: 'Open deals',
      cards: [
        { title: 'Pipeline Movement', subtitle: 'Last 30 days', metric: '+18%', accent: '#f59e0b' }
      ]
    },
    isDemo: true,
    internalNotes: 'Demo/mock connector — not affiliated with HubSpot.'
  }
];

const toolContractSpecBySlug: Record<string, unknown> = {
  'salesforce-demo': {
    entities: [
      {
        name: 'accounts',
        description: 'CRM accounts',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'industry', type: 'string' },
          { name: 'arr', type: 'currency' },
          { name: 'owner', type: 'string' },
          { name: 'status', type: 'enum', options: ['prospect', 'active', 'churned'] }
        ]
      },
      {
        name: 'opportunities',
        description: 'Sales opportunities',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'stage', type: 'enum', options: ['prospecting', 'qualified', 'proposal', 'closed-won'] },
          { name: 'value', type: 'currency' },
          { name: 'closeDate', type: 'date' }
        ]
      },
      {
        name: 'contacts',
        description: 'Account contacts',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'email', type: 'string' },
          { name: 'title', type: 'string' }
        ]
      }
    ]
  },
  'jira-demo': {
    entities: [
      {
        name: 'tickets',
        description: 'Issue tickets',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'status', type: 'enum', options: ['todo', 'in-progress', 'blocked', 'done'] },
          { name: 'priority', type: 'enum', options: ['low', 'medium', 'high', 'urgent'] },
          { name: 'assignee', type: 'string' }
        ]
      },
      {
        name: 'sprints',
        description: 'Sprint cycles',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'startDate', type: 'date' },
          { name: 'endDate', type: 'date' },
          { name: 'status', type: 'enum', options: ['planned', 'active', 'complete'] }
        ]
      },
      {
        name: 'epics',
        description: 'Epic work streams',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'status', type: 'enum', options: ['discovery', 'in-progress', 'done'] },
          { name: 'owner', type: 'string' }
        ]
      }
    ]
  },
  'linear-demo': {
    entities: [
      {
        name: 'issues',
        description: 'Engineering issues',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'status', type: 'enum', options: ['backlog', 'in-progress', 'review', 'done'] },
          { name: 'priority', type: 'enum', options: ['low', 'medium', 'high'] },
          { name: 'owner', type: 'string' }
        ]
      },
      {
        name: 'projects',
        description: 'Roadmap projects',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'stage', type: 'enum', options: ['planning', 'active', 'complete'] }
        ]
      },
      {
        name: 'cycles',
        description: 'Planning cycles',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'startDate', type: 'date' },
          { name: 'endDate', type: 'date' }
        ]
      }
    ]
  },
  'airtable-demo': {
    entities: [
      {
        name: 'bases',
        description: 'Airtable bases',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'owner', type: 'string' },
          { name: 'status', type: 'enum', options: ['draft', 'active'] }
        ]
      },
      {
        name: 'tables',
        description: 'Tables in base',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'recordCount', type: 'number' }
        ]
      },
      {
        name: 'records',
        description: 'Records in tables',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'status', type: 'enum', options: ['new', 'in-progress', 'done'] }
        ]
      }
    ]
  },
  'zendesk-demo': {
    entities: [
      {
        name: 'tickets',
        description: 'Support tickets',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'status', type: 'enum', options: ['new', 'open', 'pending', 'solved'] },
          { name: 'priority', type: 'enum', options: ['low', 'normal', 'high', 'urgent'] },
          { name: 'assignee', type: 'string' }
        ]
      },
      {
        name: 'agents',
        description: 'Support agents',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'email', type: 'string' }
        ]
      },
      {
        name: 'sla',
        description: 'SLA targets',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'status', type: 'enum', options: ['healthy', 'at-risk', 'breached'] }
        ]
      }
    ]
  },
  'hubspot-demo': {
    entities: [
      {
        name: 'deals',
        description: 'Sales deals',
        fields: [
          { name: 'title', type: 'string' },
          { name: 'stage', type: 'enum', options: ['lead', 'qualified', 'proposal', 'closed-won'] },
          { name: 'amount', type: 'currency' },
          { name: 'owner', type: 'string' }
        ]
      },
      {
        name: 'contacts',
        description: 'Contacts',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'email', type: 'string' }
        ]
      },
      {
        name: 'campaigns',
        description: 'Marketing campaigns',
        fields: [
          { name: 'name', type: 'string' },
          { name: 'status', type: 'enum', options: ['draft', 'active', 'paused'] }
        ]
      }
    ]
  }
};

async function seed() {
  await prisma.dataset.deleteMany();
  await prisma.toolContract.deleteMany();
  await prisma.app.deleteMany();
  await prisma.tenant.deleteMany();

  const sharedTenant = await prisma.tenant.create({
    data: { name: 'Shared Demo Tenant', purpose: TenantPurpose.shared_demo }
  });

  const customerTenant = await prisma.tenant.create({
    data: { name: 'Acme Corp', purpose: TenantPurpose.per_customer }
  });

  const seTenant = await prisma.tenant.create({
    data: { name: 'SE Sandbox', purpose: TenantPurpose.per_se }
  });

  for (const app of demoApps) {
    const created = await prisma.app.create({
      data: app
    });

    const contractSpec = (toolContractSpecBySlug[created.slug] ?? { entities: [] }) as ToolContractSpec;

    await prisma.toolContract.create({
      data: {
        appId: created.id,
        kind: ToolContractKind.custom,
        specJson: contractSpec as unknown as Prisma.InputJsonValue,
        version: '0.1.0'
      }
    });

    const generator = new MockDatasetGenerator();
    const generated = await generator.generate(contractSpec, {
      scenario: 'Baseline demo',
      persona: 'Demo Corp',
      scale: 'small'
    });

    const datasetPayload = {
      summary: generated.summary,
      ...(generated.json as Record<string, unknown>)
    };

    await prisma.dataset.createMany({
      data: [
        {
          appId: created.id,
          tenantId: sharedTenant.id,
          name: 'Shared Demo Dataset',
          json: datasetPayload,
          schemaVersion: '0.1.0',
          summary: datasetPayload.summary,
          generationMetadata: { scenario: 'Baseline demo', scale: 'small' },
          baselineJson: datasetPayload,
          baselineSummary: datasetPayload.summary
        },
        {
          appId: created.id,
          tenantId: customerTenant.id,
          name: 'Acme Demo Dataset',
          json: datasetPayload,
          schemaVersion: '0.1.0',
          summary: datasetPayload.summary,
          generationMetadata: { scenario: 'Baseline demo', scale: 'small' },
          baselineJson: datasetPayload,
          baselineSummary: datasetPayload.summary
        },
        {
          appId: created.id,
          tenantId: seTenant.id,
          name: 'SE Sandbox Dataset',
          json: datasetPayload,
          schemaVersion: '0.1.0',
          summary: datasetPayload.summary,
          generationMetadata: { scenario: 'Baseline demo', scale: 'small' },
          baselineJson: datasetPayload,
          baselineSummary: datasetPayload.summary
        }
      ]
    });
  }
}

seed()
  .catch((error) => {
    console.error('Seed failed', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
