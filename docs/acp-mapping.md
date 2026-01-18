# Agentic Commerce Protocol (ACP) Mapping

This document describes the mapping between ACP concepts and MacysGPT implementation.

## Overview

The Agentic Commerce Protocol (ACP) defines a standard set of tools and interfaces for conversational commerce agents. MacysGPT implements this protocol to enable natural language shopping experiences.

## ACP Tool Mapping

### Product Discovery Tools

| ACP Tool | API Endpoint | Description |
|----------|--------------|-------------|
| `product.search` | `GET /api/products/search` | Search and filter products |
| `product.get` | `GET /api/products/:productId` | Get detailed product info |
| `product.compare` | `GET /api/products/compare` | Compare multiple products |

### Cart Management Tools

| ACP Tool | API Endpoint | Description |
|----------|--------------|-------------|
| `cart.create` | `POST /api/cart` | Create new shopping cart |
| `cart.add` | `POST /api/cart/:cartId/items` | Add item to cart |
| `cart.remove` | `DELETE /api/cart/:cartId/items/:itemId` | Remove item from cart |
| `cart.updateQty` | `PATCH /api/cart/:cartId/items/:itemId` | Update item quantity |
| `cart.summary` | `GET /api/cart/:cartId` | Get cart summary |
| `cart.applyPromo` | `POST /api/cart/:cartId/promo` | Apply promo code |

### Checkout Tools

| ACP Tool | API Endpoint | Description |
|----------|--------------|-------------|
| `checkout.handoff` | `POST /api/checkout/handoff` | Generate secure checkout URL |

### Policy Tools

| ACP Tool | API Endpoint | Description |
|----------|--------------|-------------|
| `policy.explain` | `GET /api/policies/:policyType` | Get policy information |

### Telemetry Tools

| ACP Tool | API Endpoint | Description |
|----------|--------------|-------------|
| `telemetry.log` | `POST /api/telemetry` | Log analytics events |

## Data Flow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  ChatGPT/GPT    │────▶│  MacysGPT API   │────▶│  Macy's Adapter │
│  Actions        │     │  (Fastify)      │     │  (Mock/Real)    │
│                 │◀────│                 │◀────│                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        │                       │                       │
        ▼                       ▼                       ▼
   User Intent           ACP Tool Call           Commerce Data
```

## Tool Categories

### Discovery Tools
Used during product exploration phase:
- Search by keyword, category, brand
- Filter by price, size, color, availability
- Sort by relevance, price, rating
- Get detailed product information
- Compare products side-by-side

### Cart Tools
Used during selection phase:
- Create session-based cart
- Add products with variant selection
- Update quantities
- Remove items
- Apply promotional codes
- Get cart summary with pricing

### Checkout Tools
Used during purchase phase:
- Generate secure checkout URL
- Handoff to macys.com for payment
- No payment data handling in agent

### Support Tools
Used throughout conversation:
- Policy explanations
- Promotion listings
- Analytics logging

## Session Management

### Session Flow
```
1. User starts conversation
2. GPT generates session ID
3. cart.create establishes cart
4. Cart persists for 24 hours
5. checkout.handoff creates 30-min URL
6. User completes on macys.com
```

### Session ID Requirements
- UUID format or alphanumeric (10-64 chars)
- No PII in session ID
- Validated before use

## Cart State Machine

```
         ┌──────────┐
         │          │
    ┌────│  Empty   │────┐
    │    │          │    │
    │    └──────────┘    │
    │         │          │
    │    cart.add        │
    │         │          │
    │         ▼          │
    │    ┌──────────┐    │
    │    │          │    │
    │────│  Active  │────│
    │    │          │    │
    │    └──────────┘    │
    │         │          │
    │  checkout.handoff  │ cart.remove (last item)
    │         │          │
    │         ▼          │
    │    ┌──────────┐    │
    │    │          │    │
    └────│ Checkout │◀───┘
         │          │
         └──────────┘
              │
         (on macys.com)
              │
              ▼
         ┌──────────┐
         │          │
         │ Complete │
         │          │
         └──────────┘
```

## Response Format

All ACP tools return consistent response format:

```typescript
interface ToolResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
```

### Success Response
```json
{
  "success": true,
  "data": {
    // Tool-specific data
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "Product with ID 'xyz' not found",
    "details": {}
  }
}
```

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `PRODUCT_NOT_FOUND` | 404 | Product doesn't exist |
| `CART_NOT_FOUND` | 404 | Cart doesn't exist or expired |
| `POLICY_NOT_FOUND` | 404 | Unknown policy type |
| `INSUFFICIENT_INVENTORY` | 400 | Not enough stock |
| `INVALID_PROMO_CODE` | 400 | Promo code invalid/expired |
| `VALIDATION_ERROR` | 400 | Invalid request parameters |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

## Integration Checklist

### For GPT Actions
- [ ] Import actions-schema.json into GPT configuration
- [ ] Configure server URL in schema
- [ ] Test all endpoints with sample data
- [ ] Verify error handling

### For API Consumers
- [ ] Implement rate limiting (100 req/min)
- [ ] Handle all error codes gracefully
- [ ] Implement session management
- [ ] Never store PII from responses
