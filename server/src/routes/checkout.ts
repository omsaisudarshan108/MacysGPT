// Checkout routes for OpenAPI actions

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { ACPTools } from '../services/acp-tools.js';

// Request schemas
const handoffSchema = z.object({
  cartId: z.string().uuid(),
  returnUrl: z.string().url().optional(),
});

export function registerCheckoutRoutes(fastify: FastifyInstance, tools: ACPTools): void {
  // Create checkout handoff
  fastify.post('/api/checkout/handoff', {
    schema: {
      description: 'Generate a secure checkout URL for completing purchase on macys.com',
      tags: ['Checkout'],
      body: {
        type: 'object',
        required: ['cartId'],
        properties: {
          cartId: { type: 'string', format: 'uuid', description: 'Cart ID to checkout' },
          returnUrl: { type: 'string', format: 'uri', description: 'URL to return to after checkout' },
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
                handoffId: { type: 'string' },
                checkoutUrl: { type: 'string', format: 'uri' },
                expiresAt: { type: 'string', format: 'date-time' },
                cartSummary: {
                  type: 'object',
                  properties: {
                    itemCount: { type: 'integer' },
                    total: { type: 'number' },
                  },
                },
                instructions: { type: 'string' },
              },
            },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
    },
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const params = handoffSchema.parse(request.body);
    const result = await tools.checkoutHandoff(params);
    return reply.send(result);
  });
}
