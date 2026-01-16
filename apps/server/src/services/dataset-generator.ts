import { faker } from '@faker-js/faker';

export type GenerationScale = 'small' | 'medium' | 'large';

export interface GenerationInput {
  scenario: string;
  persona: string;
  scale: GenerationScale;
  constraints?: string;
  seed?: number;
}

export interface EntityField {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'enum' | 'currency';
  required?: boolean;
  options?: string[];
}

export interface EntitySchema {
  name: string;
  description?: string;
  fields: EntityField[];
}

export interface ToolContractSpec {
  entities: EntitySchema[];
}

export interface GeneratedDataset {
  json: Record<string, unknown>;
  summary: string;
  metadata: Record<string, unknown>;
}

export interface DatasetGenerator {
  generate(spec: ToolContractSpec, input: GenerationInput): Promise<GeneratedDataset>;
}

const scaleMap: Record<GenerationScale, number> = {
  small: 12,
  medium: 40,
  large: 120
};

function valueForField(field: EntityField, persona: string) {
  const name = field.name.toLowerCase();
  if (field.type === 'enum' && field.options?.length) {
    return faker.helpers.arrayElement(field.options);
  }
  if (field.type === 'boolean') return faker.datatype.boolean();
  if (field.type === 'number') return faker.number.int({ min: 1, max: 9999 });
  if (field.type === 'currency') return Number(faker.finance.amount({ min: 100, max: 250000, dec: 2 }));
  if (field.type === 'date') return faker.date.recent({ days: 45 }).toISOString();

  if (name.includes('email')) return faker.internet.email({ provider: 'example.com' });
  if (name.includes('name')) return faker.person.fullName();
  if (name.includes('title')) return faker.company.catchPhrase();
  if (name.includes('status')) return faker.helpers.arrayElement(['new', 'active', 'on-hold', 'closed']);
  if (name.includes('priority')) return faker.helpers.arrayElement(['low', 'medium', 'high', 'urgent']);
  if (name.includes('stage')) return faker.helpers.arrayElement(['prospect', 'qualified', 'negotiation', 'closed-won']);
  if (name.includes('owner')) return faker.person.fullName();
  if (name.includes('company')) return persona || faker.company.name();
  if (name.includes('description')) return faker.lorem.sentence({ min: 8, max: 14 });

  return faker.lorem.words({ min: 2, max: 5 });
}

export class MockDatasetGenerator implements DatasetGenerator {
  async generate(spec: ToolContractSpec, input: GenerationInput): Promise<GeneratedDataset> {
    if (input.seed !== undefined) {
      faker.seed(input.seed);
    }

    const recordCount = scaleMap[input.scale] ?? scaleMap.small;
    const entities: Record<string, Array<Record<string, unknown>>> = {};

    spec.entities.forEach((entity) => {
      entities[entity.name] = Array.from({ length: recordCount }).map((_, idx) => {
        const record: Record<string, unknown> = {
          id: `${entity.name}-${idx + 1}`
        };

        entity.fields.forEach((field) => {
          record[field.name] = valueForField(field, input.persona);
        });

        return record;
      });
    });

    const summary = `Generated ${input.scale} dataset for ${input.scenario}`;

    return {
      json: { entities },
      summary,
      metadata: {
        scenario: input.scenario,
        persona: input.persona,
        scale: input.scale,
        constraints: input.constraints ?? null,
        seed: input.seed ?? null
      }
    };
  }
}

export function getDatasetGenerator(): DatasetGenerator {
  if (process.env.OPENAI_API_KEY) {
    console.warn('[connector-hub] OPENAI_API_KEY detected; OpenAI generator not implemented yet.');
  }
  return new MockDatasetGenerator();
}
