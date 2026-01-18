import { z } from 'zod';

const configSchema = z.object({
  env: z.enum(['development', 'production', 'test']).default('development'),
  port: z.coerce.number().default(3000),
  host: z.string().default('0.0.0.0'),

  database: z.object({
    url: z.string(),
  }),

  redis: z.object({
    url: z.string(),
  }),

  security: z.object({
    apiKeyHeader: z.string().default('X-API-Key'),
    allowedDomains: z.array(z.string()),
    rateLimitMax: z.coerce.number().default(100),
    rateLimitWindowMs: z.coerce.number().default(60000),
    piiRedactionEnabled: z.coerce.boolean().default(true),
  }),

  macys: z.object({
    adapter: z.enum(['mock', 'api']).default('mock'),
    apiBaseUrl: z.string().optional(),
    apiKey: z.string().optional(),
  }),

  checkout: z.object({
    handoffBaseUrl: z.string().default('https://www.macys.com/checkout'),
    handoffSecret: z.string(),
  }),

  telemetry: z.object({
    enabled: z.coerce.boolean().default(true),
  }),

  logLevel: z.enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal']).default('info'),
});

type Config = z.infer<typeof configSchema>;

function loadConfig(): Config {
  const rawConfig = {
    env: process.env['NODE_ENV'],
    port: process.env['PORT'],
    host: process.env['HOST'],

    database: {
      url: process.env['DATABASE_URL'] ?? 'postgresql://macysgpt:macysgpt@localhost:5432/macysgpt',
    },

    redis: {
      url: process.env['REDIS_URL'] ?? 'redis://localhost:6379',
    },

    security: {
      apiKeyHeader: process.env['API_KEY_HEADER'],
      allowedDomains: (process.env['ALLOWED_DOMAINS'] ?? 'chat.openai.com,chatgpt.com,api.openai.com').split(','),
      rateLimitMax: process.env['RATE_LIMIT_MAX'],
      rateLimitWindowMs: process.env['RATE_LIMIT_WINDOW_MS'],
      piiRedactionEnabled: process.env['PII_REDACTION_ENABLED'],
    },

    macys: {
      adapter: process.env['MACYS_ADAPTER'],
      apiBaseUrl: process.env['MACYS_API_BASE_URL'],
      apiKey: process.env['MACYS_API_KEY'],
    },

    checkout: {
      handoffBaseUrl: process.env['CHECKOUT_HANDOFF_BASE_URL'],
      handoffSecret: process.env['CHECKOUT_HANDOFF_SECRET'] ?? 'dev-secret-key-change-in-production',
    },

    telemetry: {
      enabled: process.env['TELEMETRY_ENABLED'],
    },

    logLevel: process.env['LOG_LEVEL'],
  };

  return configSchema.parse(rawConfig);
}

export const config = loadConfig();
