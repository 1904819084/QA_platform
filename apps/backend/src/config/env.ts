import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

function readNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const env = {
  port: readNumber(process.env.PORT, 3001),
  storageRoot: process.env.STORAGE_ROOT ?? path.resolve(process.cwd(), '../../storage'),
  postgres: {
    host: process.env.POSTGRES_HOST ?? 'localhost',
    port: readNumber(process.env.POSTGRES_PORT, 5432),
    database: process.env.POSTGRES_DB ?? 'qa_platform',
    user: process.env.POSTGRES_USER ?? 'bytedance',
    password: process.env.POSTGRES_PASSWORD ?? '123456',
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: readNumber(process.env.REDIS_PORT, 6379),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  inspectionQueue: {
    concurrency: readNumber(process.env.INSPECTION_QUEUE_CONCURRENCY, 1),
  },
  fornax: {
    ak: process.env.FORNAX_AK ?? '',
    sk: process.env.FORNAX_SK ?? '',
    region: process.env.FORNAX_REGION ?? 'CN',
    servicePsm: process.env.FORNAX_SERVICE_PSM ?? 'fornax.qa_platform',
    serviceCluster: process.env.FORNAX_SERVICE_CLUSTER || undefined,
    serviceEnv: process.env.FORNAX_SERVICE_ENV ?? 'boe_qa_platform',
    serviceIsBoe: process.env.FORNAX_SERVICE_IS_BOE !== 'false',
    serviceIsTce: Boolean(process.env.FORNAX_SERVICE_IS_TCE),
    ztiToken: process.env.FORNAX_ZTI_TOKEN || undefined,
    promptKey: process.env.FORNAX_QA_PROMPT_KEY ?? 'demo.qa_review_agent.prompt',
    promptVersion: process.env.FORNAX_QA_PROMPT_VERSION || undefined,
    timeoutMs: readNumber(process.env.FORNAX_TIMEOUT_MS, 60_000),
  },
};
