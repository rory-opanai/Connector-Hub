import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { PrismaClient, TenantPurpose } from '@prisma/client';
import { buildServer } from './app';

const prisma = new PrismaClient();

const testSlug = `runtime-test-${crypto.randomUUID()}`;
let tenantId = '';
let datasetId = '';
let appId = '';

const seedEntities = {
  entities: {
    tickets: [
      { id: 't-1', title: 'First ticket', status: 'open' },
      { id: 't-2', title: 'Second ticket', status: 'closed' }
    ]
  }
};

describe('mock runtime', () => {
  beforeAll(async () => {
    const tenant = await prisma.tenant.create({
      data: { name: 'Runtime Tenant', purpose: TenantPurpose.per_se }
    });
    tenantId = tenant.id;

    const app = await prisma.app.create({
      data: {
        name: 'Runtime Test App',
        slug: testSlug,
        description: 'Test app for runtime',
        category: 'Test',
        capabilities: ['reads'],
        version: '0.1.0',
        isDemo: true
      }
    });
    appId = app.id;

    const dataset = await prisma.dataset.create({
      data: {
        appId: app.id,
        tenantId: tenant.id,
        name: 'Runtime Dataset',
        json: seedEntities,
        schemaVersion: '0.1.0'
      }
    });
    datasetId = dataset.id;
  });

  afterAll(async () => {
    await prisma.dataset.deleteMany({ where: { id: datasetId } });
    await prisma.app.deleteMany({ where: { id: appId } });
    await prisma.tenant.deleteMany({ where: { id: tenantId } });
    await prisma.$disconnect();
  });

  it('responds to health', async () => {
    const app = await buildServer();
    const response = await app.inject({ method: 'GET', url: `/mock/${testSlug}/health` });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: 'ok', appSlug: testSlug });
    await app.close();
  });

  it('lists entities', async () => {
    const app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: `/mock/${testSlug}/tickets`,
      headers: { 'x-demo-tenant': tenantId }
    });
    expect(response.statusCode).toBe(200);
    expect(response.json().items.length).toBe(2);
    await app.close();
  });

  it('gets an entity by id', async () => {
    const app = await buildServer();
    const response = await app.inject({
      method: 'GET',
      url: `/mock/${testSlug}/tickets/t-1`,
      headers: { 'x-demo-tenant': tenantId }
    });
    expect(response.statusCode).toBe(200);
    expect(response.json().title).toBe('First ticket');
    await app.close();
  });

  it('creates a new entity', async () => {
    const app = await buildServer();
    const response = await app.inject({
      method: 'POST',
      url: `/mock/${testSlug}/tickets`,
      headers: { 'x-demo-tenant': tenantId },
      payload: { title: 'Third ticket', status: 'open' }
    });
    expect(response.statusCode).toBe(201);
    expect(response.json().title).toBe('Third ticket');
    await app.close();
  });

  it('updates an entity', async () => {
    const app = await buildServer();
    const response = await app.inject({
      method: 'PATCH',
      url: `/mock/${testSlug}/tickets/t-2`,
      headers: { 'x-demo-tenant': tenantId },
      payload: { status: 'resolved' }
    });
    expect(response.statusCode).toBe(200);
    expect(response.json().status).toBe('resolved');
    await app.close();
  });
});
