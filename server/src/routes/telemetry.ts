// Telemetry routes for logging events

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { ACPTools } from '../services/acp-tools.js';
import { hashIpAddress } from '../middleware/security.js';

// Request schemas
const telemetryEventSchema = z.object({
  sessionId: z.string().optional(),
  eventType: z.string().min(1).max(100),
  toolName: z.string().optional(),
  requestData: z.record(z.unknown()).optional(),
  responseData: z.record(z.unknown()).optional(),
  latencyMs: z.number().int().optional(),
  errorMessage: z.string().optional(),
});

export function registerTelemetryRoutes(fastify: FastifyInstance, tools: ACPTools): void {
  // Log telemetry event
  fastify.post('/api/telemetry', {
    schema: {
      description: 'Log a telemetry event for analytics',
      tags: ['Telemetry'],
      body: {
        type: 'object',
        required: ['eventType'],
        properties: {
          sessionId: { type: 'string', description: 'Session identifier' },
          eventType: { type: 'string', minLength: 1, maxLength: 100, description: 'Type of event' },
          toolName: { type: 'string', description: 'Name of the tool that generated the event' },
          requestData: { type: 'object', description: 'Request data (PII will be redacted)' },
          responseData: { type: 'object', description: 'Response data (PII will be redacted)' },
          latencyMs: { type: 'integer', description: 'Request latency in milliseconds' },
          errorMessage: { type: 'string', description: 'Error message if applicable' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                logged: { type: 'boolean' },
              },
            },
          },
        },
      },
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const event = telemetryEventSchema.parse(request.body);

    // Add request metadata
    const enrichedEvent = {
      ...event,
      userAgent: request.headers['user-agent'],
      ipAddressHash: hashIpAddress(request.ip),
    };

    const result = await tools.telemetryLog(enrichedEvent);
    return reply.send(result);
  });
}
