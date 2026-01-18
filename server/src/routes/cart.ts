// Cart routes for OpenAPI actions

import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import type { ACPTools } from '../services/acp-tools.js';
import { validateSessionId } from '../middleware/security.js';

// Request schemas
const createCartSchema = z.object({
  sessionId: z.string().min(1).refine(validateSessionId, {
    message: 'Invalid session ID format',
  }),
});

const cartIdParamSchema = z.object({
  cartId: z.string().uuid(),
});

const addToCartSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(99),
});

const updateQuantitySchema = z.object({
  quantity: z.number().int().min(0).max(99),
});

const itemIdParamSchema = z.object({
  cartId: z.string().uuid(),
  itemId: z.string().uuid(),
});

const applyPromoSchema = z.object({
  promoCode: z.string().min(1).max(50),
});

export function registerCartRoutes(fastify: FastifyInstance, tools: ACPTools): void {
  // Create cart
  fastify.post('/api/cart', {
    schema: {
      description: 'Create a new shopping cart',
      tags: ['Cart'],
      body: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: {
            type: 'string',
            description: 'Unique session identifier',
            minLength: 10,
            maxLength: 64,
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
                cartId: { type: 'string' },
                sessionId: { type: 'string' },
                createdAt: { type: 'string' },
                expiresAt: { type: 'string' },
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
    const { sessionId } = createCartSchema.parse(request.body);
    const result = await tools.cartCreate(sessionId);
    return reply.send(result);
  });

  // Get cart summary
  fastify.get('/api/cart/:cartId', {
    schema: {
      description: 'Get full cart summary including all items',
      tags: ['Cart'],
      params: {
        type: 'object',
        required: ['cartId'],
        properties: {
          cartId: { type: 'string', format: 'uuid', description: 'Cart ID' },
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
                cartId: { type: 'string' },
                status: { type: 'string' },
                items: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      itemId: { type: 'string' },
                      productId: { type: 'string' },
                      productName: { type: 'string' },
                      brand: { type: 'string' },
                      variant: { type: 'string' },
                      quantity: { type: 'integer' },
                      unitPrice: { type: 'number' },
                      totalPrice: { type: 'number' },
                    },
                  },
                },
                subtotal: { type: 'number' },
                discount: { type: 'number' },
                promoCode: { type: 'string' },
                promoDiscount: { type: 'number' },
                tax: { type: 'number' },
                total: { type: 'number' },
                itemCount: { type: 'integer' },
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
    const { cartId } = cartIdParamSchema.parse(request.params);
    const result = await tools.cartSummary(cartId);
    return reply.send(result);
  });

  // Add item to cart
  fastify.post('/api/cart/:cartId/items', {
    schema: {
      description: 'Add an item to the cart',
      tags: ['Cart'],
      params: {
        type: 'object',
        required: ['cartId'],
        properties: {
          cartId: { type: 'string', format: 'uuid', description: 'Cart ID' },
        },
      },
      body: {
        type: 'object',
        required: ['productId', 'quantity'],
        properties: {
          productId: { type: 'string', description: 'Product ID to add' },
          variantId: { type: 'string', description: 'Specific variant ID (for size/color)' },
          quantity: { type: 'integer', minimum: 1, maximum: 99, description: 'Quantity to add' },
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
                cartId: { type: 'string' },
                itemAdded: {
                  type: 'object',
                  properties: {
                    productName: { type: 'string' },
                    variant: { type: 'string' },
                    quantity: { type: 'integer' },
                    unitPrice: { type: 'number' },
                    totalPrice: { type: 'number' },
                  },
                },
                cartSummary: {
                  type: 'object',
                  properties: {
                    itemCount: { type: 'integer' },
                    subtotal: { type: 'number' },
                    total: { type: 'number' },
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
    const { cartId } = cartIdParamSchema.parse(request.params);
    const body = addToCartSchema.parse(request.body);
    const result = await tools.cartAdd({
      cartId,
      ...body,
    });
    return reply.send(result);
  });

  // Update item quantity
  fastify.patch('/api/cart/:cartId/items/:itemId', {
    schema: {
      description: 'Update quantity of an item in the cart',
      tags: ['Cart'],
      params: {
        type: 'object',
        required: ['cartId', 'itemId'],
        properties: {
          cartId: { type: 'string', format: 'uuid', description: 'Cart ID' },
          itemId: { type: 'string', format: 'uuid', description: 'Cart item ID' },
        },
      },
      body: {
        type: 'object',
        required: ['quantity'],
        properties: {
          quantity: {
            type: 'integer',
            minimum: 0,
            maximum: 99,
            description: 'New quantity (0 removes item)',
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
                cartId: { type: 'string' },
                itemUpdated: {
                  type: 'object',
                  properties: {
                    itemId: { type: 'string' },
                    newQuantity: { type: 'integer' },
                    totalPrice: { type: 'number' },
                  },
                },
                cartSummary: {
                  type: 'object',
                  properties: {
                    itemCount: { type: 'integer' },
                    subtotal: { type: 'number' },
                    total: { type: 'number' },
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
    const { cartId, itemId } = itemIdParamSchema.parse(request.params);
    const { quantity } = updateQuantitySchema.parse(request.body);
    const result = await tools.cartUpdateQty({ cartId, itemId, quantity });
    return reply.send(result);
  });

  // Remove item from cart
  fastify.delete('/api/cart/:cartId/items/:itemId', {
    schema: {
      description: 'Remove an item from the cart',
      tags: ['Cart'],
      params: {
        type: 'object',
        required: ['cartId', 'itemId'],
        properties: {
          cartId: { type: 'string', format: 'uuid', description: 'Cart ID' },
          itemId: { type: 'string', format: 'uuid', description: 'Cart item ID' },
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
                cartId: { type: 'string' },
                itemRemoved: { type: 'boolean' },
                cartSummary: {
                  type: 'object',
                  properties: {
                    itemCount: { type: 'integer' },
                    subtotal: { type: 'number' },
                    total: { type: 'number' },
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
    const { cartId, itemId } = itemIdParamSchema.parse(request.params);
    const result = await tools.cartRemove({ cartId, itemId });
    return reply.send(result);
  });

  // Apply promo code
  fastify.post('/api/cart/:cartId/promo', {
    schema: {
      description: 'Apply a promotional code to the cart',
      tags: ['Cart'],
      params: {
        type: 'object',
        required: ['cartId'],
        properties: {
          cartId: { type: 'string', format: 'uuid', description: 'Cart ID' },
        },
      },
      body: {
        type: 'object',
        required: ['promoCode'],
        properties: {
          promoCode: { type: 'string', minLength: 1, maxLength: 50, description: 'Promotional code' },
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
                cartId: { type: 'string' },
                promoApplied: {
                  type: 'object',
                  properties: {
                    code: { type: 'string' },
                    discount: { type: 'number' },
                    description: { type: 'string' },
                  },
                },
                cartSummary: {
                  type: 'object',
                  properties: {
                    subtotal: { type: 'number' },
                    discount: { type: 'number' },
                    tax: { type: 'number' },
                    total: { type: 'number' },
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
    const { cartId } = cartIdParamSchema.parse(request.params);
    const { promoCode } = applyPromoSchema.parse(request.body);
    const result = await tools.cartApplyPromo({ cartId, promoCode });
    return reply.send(result);
  });
}
