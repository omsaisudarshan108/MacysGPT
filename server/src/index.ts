// MacysGPT Server - Main entry point

import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

import { config } from './config/index.js';
import { createMacysAdapter } from '../../connectors/macys/index.js';
import { createACPTools } from './services/acp-tools.js';
import { registerSecurityHooks, securityHeaders } from './middleware/security.js';

// Import routes
import { registerProductRoutes } from './routes/products.js';
import { registerCartRoutes } from './routes/cart.js';
import { registerCheckoutRoutes } from './routes/checkout.js';
import { registerPolicyRoutes } from './routes/policy.js';
import { registerPromotionsRoutes } from './routes/promotions.js';
import { registerTelemetryRoutes } from './routes/telemetry.js';

async function buildServer() {
  const fastify = Fastify({
    logger: {
      level: config.logLevel,
      transport:
        config.env === 'development'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
              },
            }
          : undefined,
    },
  });

  // Register CORS
  await fastify.register(cors, {
    origin: config.env === 'development' ? true : config.security.allowedDomains,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', config.security.apiKeyHeader],
    credentials: true,
  });

  // Register rate limiting
  await fastify.register(rateLimit, {
    max: config.security.rateLimitMax,
    timeWindow: config.security.rateLimitWindowMs,
    keyGenerator: (request) => {
      // Use session ID if available, otherwise IP
      const sessionId = request.headers['x-session-id'];
      return typeof sessionId === 'string' ? sessionId : request.ip;
    },
  });

  // Register OpenAPI/Swagger
  await fastify.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'MacysGPT API',
        description: 'Conversational Commerce API for ChatGPT integration with Macy\'s',
        version: '1.0.0',
        contact: {
          name: 'MacysGPT Support',
        },
      },
      servers: [
        {
          url: config.env === 'production'
            ? 'https://api.macysgpt.com'
            : `http://${config.host}:${config.port}`,
          description: config.env === 'production' ? 'Production server' : 'Development server',
        },
      ],
      tags: [
        { name: 'Products', description: 'Product search and information' },
        { name: 'Cart', description: 'Shopping cart management' },
        { name: 'Checkout', description: 'Checkout and payment handoff' },
        { name: 'Policies', description: 'Store policies and information' },
        { name: 'Promotions', description: 'Active promotions and discounts' },
        { name: 'Telemetry', description: 'Analytics and logging' },
      ],
      components: {
        securitySchemes: {
          apiKey: {
            type: 'apiKey',
            in: 'header',
            name: config.security.apiKeyHeader,
          },
        },
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });

  // Add security headers
  fastify.addHook('onSend', async (_request, reply, payload) => {
    for (const [header, value] of Object.entries(securityHeaders)) {
      reply.header(header, value);
    }
    return payload;
  });

  // Register security hooks
  registerSecurityHooks(fastify);

  // Create adapter and tools
  const adapter = createMacysAdapter();
  const tools = createACPTools(adapter);

  // Register routes
  registerProductRoutes(fastify, tools);
  registerCartRoutes(fastify, tools);
  registerCheckoutRoutes(fastify, tools);
  registerPolicyRoutes(fastify, tools);
  registerPromotionsRoutes(fastify, tools);
  registerTelemetryRoutes(fastify, tools);

  // Health check endpoint
  fastify.get('/health', {
    schema: {
      description: 'Health check endpoint',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string' },
            timestamp: { type: 'string' },
            version: { type: 'string' },
          },
        },
      },
    },
  }, async () => {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
    };
  });

  // Root endpoint
  fastify.get('/', async () => {
    return {
      name: 'MacysGPT API',
      version: '1.0.0',
      documentation: '/docs',
      openapi: '/docs/json',
    };
  });

  // Error handler
  fastify.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    // Handle Zod validation errors
    if (error.name === 'ZodError') {
      return reply.status(400).send({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request parameters',
          details: error.issues,
        },
      });
    }

    // Handle rate limit errors
    if (error.statusCode === 429) {
      return reply.status(429).send({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again later.',
        },
      });
    }

    // Generic error response
    return reply.status(error.statusCode ?? 500).send({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: config.env === 'production' ? 'An error occurred' : error.message,
      },
    });
  });

  return fastify;
}

async function start() {
  try {
    const server = await buildServer();

    await server.listen({
      port: config.port,
      host: config.host,
    });

    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                      MacysGPT Server                      ║
╠═══════════════════════════════════════════════════════════╣
║  Server running at: http://${config.host}:${config.port}                ║
║  API Documentation: http://${config.host}:${config.port}/docs           ║
║  OpenAPI Schema:    http://${config.host}:${config.port}/docs/json      ║
║  Environment:       ${config.env.padEnd(37)}║
╚═══════════════════════════════════════════════════════════╝
    `);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Export for testing
export { buildServer };

// Start server if running directly
start();
