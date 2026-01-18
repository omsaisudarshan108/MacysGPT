// Product routes for OpenAPI actions

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { ACPTools } from '../services/acp-tools.js';

// Request schemas
const searchSchema = z.object({
  query: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  size: z.string().optional(),
  color: z.string().optional(),
  inStock: z.coerce.boolean().optional(),
  sortBy: z.enum(['relevance', 'price_asc', 'price_desc', 'rating', 'newest']).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(10),
});

const productIdSchema = z.object({
  productId: z.string().min(1),
});

const compareSchema = z.object({
  productIds: z.string().transform((val) => val.split(',')),
});

export function registerProductRoutes(fastify: FastifyInstance, tools: ACPTools): void {
  // Product search
  fastify.get('/api/products/search', {
    schema: {
      description: 'Search for products with filters',
      tags: ['Products'],
      querystring: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Search query text' },
          category: { type: 'string', description: 'Filter by category' },
          brand: { type: 'string', description: 'Filter by brand' },
          minPrice: { type: 'number', description: 'Minimum price filter' },
          maxPrice: { type: 'number', description: 'Maximum price filter' },
          size: { type: 'string', description: 'Filter by size' },
          color: { type: 'string', description: 'Filter by color' },
          inStock: { type: 'boolean', description: 'Filter to in-stock items only' },
          sortBy: {
            type: 'string',
            enum: ['relevance', 'price_asc', 'price_desc', 'rating', 'newest'],
            description: 'Sort order',
          },
          page: { type: 'integer', minimum: 1, default: 1, description: 'Page number' },
          limit: { type: 'integer', minimum: 1, maximum: 50, default: 10, description: 'Results per page' },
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
                products: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      name: { type: 'string' },
                      brand: { type: 'string' },
                      price: { type: 'number' },
                      currency: { type: 'string' },
                      rating: { type: 'number' },
                      reviewCount: { type: 'integer' },
                      imageUrl: { type: 'string' },
                      availableColors: { type: 'array', items: { type: 'string' } },
                      availableSizes: { type: 'array', items: { type: 'string' } },
                      inStock: { type: 'boolean' },
                    },
                  },
                },
                total: { type: 'integer' },
                page: { type: 'integer' },
                hasMore: { type: 'boolean' },
                filters: {
                  type: 'object',
                  properties: {
                    categories: { type: 'array', items: { type: 'string' } },
                    brands: { type: 'array', items: { type: 'string' } },
                    priceRange: {
                      type: 'object',
                      properties: {
                        min: { type: 'number' },
                        max: { type: 'number' },
                      },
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
    const params = searchSchema.parse(request.query);
    const result = await tools.productSearch(params);
    return reply.send(result);
  });

  // Get single product
  fastify.get('/api/products/:productId', {
    schema: {
      description: 'Get detailed product information by ID',
      tags: ['Products'],
      params: {
        type: 'object',
        required: ['productId'],
        properties: {
          productId: { type: 'string', description: 'Product ID' },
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
                id: { type: 'string' },
                sku: { type: 'string' },
                name: { type: 'string' },
                brand: { type: 'string' },
                category: { type: 'string' },
                subcategory: { type: 'string' },
                description: { type: 'string' },
                basePrice: { type: 'number' },
                currency: { type: 'string' },
                imageUrl: { type: 'string' },
                rating: { type: 'number' },
                reviewCount: { type: 'integer' },
                variants: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      sku: { type: 'string' },
                      size: { type: 'string' },
                      color: { type: 'string' },
                      price: { type: 'number' },
                      inStock: { type: 'boolean' },
                      inventoryCount: { type: 'integer' },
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
    const { productId } = productIdSchema.parse(request.params);
    const result = await tools.productGet(productId);
    return reply.send(result);
  });

  // Compare products
  fastify.get('/api/products/compare', {
    schema: {
      description: 'Compare multiple products side by side',
      tags: ['Products'],
      querystring: {
        type: 'object',
        required: ['productIds'],
        properties: {
          productIds: {
            type: 'string',
            description: 'Comma-separated list of product IDs (2-5 products)',
          },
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
                products: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      name: { type: 'string' },
                      brand: { type: 'string' },
                      price: { type: 'number' },
                      rating: { type: 'number' },
                    },
                  },
                },
                comparison: { type: 'object' },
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
    const { productIds } = compareSchema.parse(request.query);
    const result = await tools.productCompare(productIds);
    return reply.send(result);
  });
}
