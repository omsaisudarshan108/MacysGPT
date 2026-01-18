// Policy routes for OpenAPI actions

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { ACPTools } from '../services/acp-tools.js';

// Request schemas
const policyQuerySchema = z.object({
  policyType: z.enum(['return', 'shipping', 'price_match', 'warranty', 'privacy']),
  category: z.string().optional(),
  productId: z.string().optional(),
});

export function registerPolicyRoutes(fastify: FastifyInstance, tools: ACPTools): void {
  // Get policy explanation
  fastify.get('/api/policies/:policyType', {
    schema: {
      description: 'Get detailed explanation of a store policy',
      tags: ['Policies'],
      params: {
        type: 'object',
        required: ['policyType'],
        properties: {
          policyType: {
            type: 'string',
            enum: ['return', 'shipping', 'price_match', 'warranty', 'privacy'],
            description: 'Type of policy to retrieve',
          },
        },
      },
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'Product category for category-specific policies' },
          productId: { type: 'string', description: 'Product ID for product-specific policies' },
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
                policyType: { type: 'string' },
                title: { type: 'string' },
                summary: { type: 'string' },
                details: { type: 'string' },
                effectiveDate: { type: 'string' },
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
    const params = policyQuerySchema.parse({
      ...request.params,
      ...request.query,
    });
    const result = await tools.policyExplain(params);
    return reply.send(result);
  });

  // List all available policies
  fastify.get('/api/policies', {
    schema: {
      description: 'List all available policy types',
      tags: ['Policies'],
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                policies: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      type: { type: 'string' },
                      title: { type: 'string' },
                      description: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  }, async (_request: FastifyRequest, reply: FastifyReply) => {
    return reply.send({
      success: true,
      data: {
        policies: [
          { type: 'return', title: 'Return Policy', description: 'Information about returns and exchanges' },
          { type: 'shipping', title: 'Shipping Policy', description: 'Shipping options, costs, and delivery times' },
          { type: 'price_match', title: 'Price Match Policy', description: 'Price matching guarantee details' },
          { type: 'warranty', title: 'Warranty Information', description: 'Product warranty and protection plans' },
          { type: 'privacy', title: 'Privacy Policy', description: 'How we handle your personal information' },
        ],
      },
    });
  });
}
