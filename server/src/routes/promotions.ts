// Promotions routes for OpenAPI actions

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { ACPTools } from '../services/acp-tools.js';

// Request schemas
const promotionsQuerySchema = z.object({
  category: z.string().optional(),
});

export function registerPromotionsRoutes(fastify: FastifyInstance, tools: ACPTools): void {
  // List active promotions
  fastify.get('/api/promotions', {
    schema: {
      description: 'Get list of currently active promotions and discount codes',
      tags: ['Promotions'],
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'Filter promotions by category' },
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
                promotions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      code: { type: 'string' },
                      name: { type: 'string' },
                      description: { type: 'string' },
                      discountType: { type: 'string', enum: ['percentage', 'fixed', 'bogo'] },
                      discountValue: { type: 'number' },
                      minPurchase: { type: 'number' },
                      validUntil: { type: 'string' },
                    },
                  },
                },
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
    const { category } = promotionsQuerySchema.parse(request.query);
    const result = await tools.promotionsList(category);
    return reply.send(result);
  });
}
