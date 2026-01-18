# MacysGPT

A ChatGPT Store-ready conversational commerce agent for macys.com using the Agentic Commerce Protocol (ACP).

## Overview

MacysGPT enables natural language shopping experiences through ChatGPT. Users can search products, compare items, manage their cart, and complete checkout - all through conversation.

```
User: "I'm looking for a black dress for a work event"
MacysGPT: [Searches products, presents options]
User: "Add the Calvin Klein in size 6 to my cart"
MacysGPT: [Confirms, adds to cart, shows summary]
User: "I'm ready to checkout"
MacysGPT: [Generates secure checkout URL to macys.com]
```

## Features

- **Product Discovery**: Search, filter, and compare products
- **Cart Management**: Add, remove, update items with confirmation
- **Secure Checkout**: Handoff to macys.com for payment
- **Policy Information**: Returns, shipping, warranties explained
- **Promotions**: Active discounts and promo codes

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        MacysGPT                             │
├─────────────────────────────────────────────────────────────┤
│  GPT Layer        │  API Layer        │  Connector Layer    │
│  - Instructions   │  - Fastify        │  - Adapter Interface│
│  - Actions Schema │  - OpenAPI 3.1    │  - Mock Implementation│
│                   │  - Security       │  - (API Implementation)│
└─────────────────────────────────────────────────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/macysgpt.git
cd macysgpt

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start databases (with Docker)
docker-compose up -d postgres redis

# Run migrations
npm run db:migrate

# Seed mock data
npm run db:seed

# Start development server
npm run dev
```

### Development Server

```bash
npm run dev
# Server runs at http://localhost:3000
# API docs at http://localhost:3000/docs
```

### Running Tests

```bash
# Unit tests
npm test

# Golden evaluation
npm run eval

# Type checking
npm run typecheck
```

## Project Structure

```
MacysGPT/
├── server/                 # Fastify API server
│   └── src/
│       ├── routes/         # API endpoints
│       ├── services/       # ACP tool implementations
│       ├── middleware/     # Security middleware
│       ├── db/            # Database schema & migrations
│       └── config/        # Configuration
├── connectors/
│   └── macys/             # Macy's adapter
│       ├── types.ts       # TypeScript interfaces
│       ├── mock-adapter.ts # Mock implementation
│       └── mock-catalog.ts # Sample products
├── gpt/                   # GPT configuration
│   ├── instructions.md    # GPT behavior instructions
│   ├── actions-schema.json # OpenAPI actions schema
│   └── gpt-config.json    # GPT Store config
├── docs/                  # Documentation
│   ├── acp-mapping.md     # ACP protocol mapping
│   ├── security.md        # Security architecture
│   └── threat-model.md    # STRIDE threat analysis
└── tests/
    ├── unit/              # Unit tests
    └── golden/            # Evaluation prompts
```

## ACP Tools

| Tool | Description |
|------|-------------|
| `product.search` | Search and filter products |
| `product.get` | Get detailed product info |
| `product.compare` | Compare multiple products |
| `cart.create` | Create shopping cart |
| `cart.add` | Add item to cart |
| `cart.remove` | Remove item from cart |
| `cart.updateQty` | Update item quantity |
| `cart.summary` | Get cart summary |
| `checkout.handoff` | Generate checkout URL |
| `policy.explain` | Get policy information |
| `telemetry.log` | Log analytics events |

## GPT Store Compliance

### ✅ Requirements Met

| Requirement | Implementation |
|-------------|----------------|
| No credential capture | GPT instructions prohibit; no endpoints for credentials |
| No payment processing | Checkout via secure handoff URL only |
| No web scraping | Uses adapter interface (mock/API) |
| Privacy policy | Linked in configuration |
| Rate limiting | 100 req/min per session |
| Domain allowlist | Only OpenAI domains in production |
| PII protection | Automatic redaction in responses |

### Security Features

- **PII Redaction**: Credit cards, SSN, emails, phones, addresses automatically redacted
- **Domain Allowlist**: Only accepts requests from chat.openai.com, chatgpt.com
- **Rate Limiting**: Prevents abuse (100 req/min)
- **Secure Handoff**: HMAC-signed, expiring checkout URLs
- **Input Validation**: Zod schemas on all endpoints

### Prohibited Actions

The GPT is instructed to NEVER:
- Accept payment information
- Accept login credentials
- Modify cart without user confirmation
- Fabricate prices or availability
- Make delivery guarantees
- Access external websites

## Deploying to GPT Store

### 1. Configure GPT

In ChatGPT:
1. Create new GPT
2. Copy contents of `gpt/instructions.md` to Instructions
3. Import `gpt/actions-schema.json` as Actions
4. Update server URL in schema
5. Configure privacy policy URL

### 2. Deploy API

```bash
# Build production
npm run build

# Deploy to your platform (Vercel, Railway, AWS, etc.)
# Set environment variables in production
```

### 3. Test Integration

Use the golden evaluation set:
```bash
npm run eval
```

## API Documentation

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products/search` | Search products |
| GET | `/api/products/:id` | Get product details |
| GET | `/api/products/compare` | Compare products |
| POST | `/api/cart` | Create cart |
| GET | `/api/cart/:id` | Get cart summary |
| POST | `/api/cart/:id/items` | Add to cart |
| PATCH | `/api/cart/:id/items/:itemId` | Update quantity |
| DELETE | `/api/cart/:id/items/:itemId` | Remove item |
| POST | `/api/cart/:id/promo` | Apply promo |
| POST | `/api/checkout/handoff` | Create checkout URL |
| GET | `/api/policies/:type` | Get policy |
| GET | `/api/promotions` | List promotions |
| POST | `/api/telemetry` | Log event |

Full OpenAPI documentation at `/docs` when server is running.

## Configuration

### Environment Variables

```bash
# Server
NODE_ENV=production
PORT=3000

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# Redis
REDIS_URL=redis://host:6379

# Security
ALLOWED_DOMAINS=chat.openai.com,chatgpt.com
RATE_LIMIT_MAX=100
PII_REDACTION_ENABLED=true

# Checkout
CHECKOUT_HANDOFF_BASE_URL=https://www.macys.com/checkout
CHECKOUT_HANDOFF_SECRET=your-secret-key

# Adapter
MACYS_ADAPTER=mock  # or 'api' for real implementation
```

## Mock Catalog

The mock adapter includes 20 products across categories:

- **Womens**: Dresses, Tops, Jeans
- **Mens**: Shirts, Pants, Shoes, Outerwear
- **Handbags**: Totes, Crossbody
- **Jewelry**: Watches, Necklaces
- **Beauty**: Skincare, Makeup, Fragrance
- **Home**: Bedding, Kitchen
- **Kids**: Shoes, Sleepwear

Each product has multiple variants (size/color) with inventory.

## Testing

### Unit Tests

```bash
npm test
```

Tests cover:
- Mock adapter operations
- ACP tool responses
- Security middleware
- PII redaction

### Golden Evaluation

```bash
npm run eval
```

50 prompts testing:
- Product discovery
- Cart management
- Checkout flow
- Policy queries
- Edge cases

## Contributing

1. Fork the repository
2. Create feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit pull request

## License

MIT

## Support

- [GitHub Issues](https://github.com/your-org/macysgpt/issues)
- [Documentation](./docs/)

---

Built with ❤️ for conversational commerce
