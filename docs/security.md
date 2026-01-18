# Security Architecture

This document describes the security measures implemented in MacysGPT.

## Security Principles

1. **No Credential Capture** - Never accept or store user credentials
2. **No Payment Processing** - All payments via secure handoff
3. **No Web Scraping** - Only use official APIs
4. **PII Protection** - Redact sensitive data from logs
5. **Domain Allowlist** - Only accept requests from trusted origins
6. **Rate Limiting** - Prevent abuse and DoS
7. **Secure Handoff** - Cryptographically signed checkout URLs

## Implementation Details

### Domain Allowlist

```typescript
const ALLOWED_DOMAINS = [
  'chat.openai.com',
  'chatgpt.com',
  'api.openai.com'
];
```

Requests from other origins are rejected in production:
- `Origin` header checked
- `Referer` header checked as fallback
- Development mode allows all origins for testing

### Rate Limiting

```typescript
{
  max: 100,           // requests per window
  timeWindow: 60000,  // 1 minute window
  keyGenerator: (req) => req.headers['x-session-id'] || req.ip
}
```

Rate limits applied per session or IP:
- 100 requests per minute default
- Configurable via environment
- Returns 429 when exceeded

### PII Redaction

Patterns detected and redacted:
| Type | Pattern | Replacement |
|------|---------|-------------|
| Credit Card | `\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}` | `[CARD_REDACTED]` |
| SSN | `\d{3}[-\s]?\d{2}[-\s]?\d{4}` | `[SSN_REDACTED]` |
| Email | `[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,}` | `[EMAIL_REDACTED]` |
| Phone | `(?:\+1[-\s]?)?\(?\d{3}\)?[-\s]?\d{3}[-\s]?\d{4}` | `[PHONE_REDACTED]` |
| Address | `\d+\s+[\w\s]+(?:street|st|avenue|...)` | `[ADDRESS_REDACTED]` |
| ZIP | `\d{5}(?:-\d{4})?` | `[ZIP_REDACTED]` |

Redaction applied to:
- All response bodies
- Telemetry logs
- Error messages

ID fields are preserved:
- `id`, `cartId`, `productId`, `variantId`, `sessionId`, `handoffId`

### Checkout Handoff Security

```typescript
function generateSecureToken(cartId: string): string {
  const data = `${cartId}:${Date.now()}:${uuidv4()}`;
  return crypto
    .createHmac('sha256', CHECKOUT_SECRET)
    .update(data)
    .digest('hex');
}
```

Handoff URL properties:
- HMAC-SHA256 signed token
- 30-minute expiration
- Single-use (status tracking)
- Contains cart reference only (no PII)

### Security Headers

All responses include:
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
Referrer-Policy: strict-origin-when-cross-origin
```

### Input Validation

All inputs validated using Zod schemas:
- Type checking
- Length limits
- Format validation (UUID, URLs)
- Enum constraints

Example:
```typescript
const addToCartSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().min(1).max(99),
});
```

### Session ID Validation

```typescript
function validateSessionId(sessionId: string): boolean {
  const uuidPattern = /^[a-f0-9]{8}-...-[a-f0-9]{12}$/i;
  const alphanumPattern = /^[a-zA-Z0-9_-]{10,64}$/;
  return uuidPattern.test(sessionId) || alphanumPattern.test(sessionId);
}
```

### IP Address Hashing

For privacy-preserving logging:
```typescript
function hashIpAddress(ip: string): string {
  return crypto
    .createHash('sha256')
    .update(ip + SALT)
    .digest('hex')
    .substring(0, 16);
}
```

## Security Checklist

### API Security
- [x] Rate limiting enabled
- [x] Domain allowlist enforced
- [x] Input validation on all endpoints
- [x] Security headers on all responses
- [x] Error messages don't leak internals
- [x] No SQL injection (parameterized queries)
- [x] No command injection (no shell commands)

### Data Security
- [x] PII redaction in responses
- [x] PII redaction in logs
- [x] IP addresses hashed
- [x] No credential storage
- [x] No payment data handling
- [x] Secure handoff tokens

### Infrastructure Security
- [x] HTTPS enforced (in production)
- [x] Secrets in environment variables
- [x] No hardcoded credentials
- [x] Database connection pooling
- [x] Redis connection security

### GPT-Specific Security
- [x] Actions schema defines strict types
- [x] No credential collection actions
- [x] No payment processing actions
- [x] Clear security instructions in GPT prompt
- [x] Prohibited actions documented

## Incident Response

### Rate Limit Violations
1. Log violation with hashed IP
2. Return 429 with retry-after
3. Monitor for patterns
4. Escalate if persistent

### Invalid Origin Requests
1. Log attempt with origin
2. Return 403
3. Monitor for patterns
4. Update allowlist if needed

### PII Detection in Input
1. Redact before processing
2. Log sanitized request
3. Respond normally
4. Do not store original

## Compliance Notes

### GPT Store Requirements
- No credential capture: ✅
- No payment processing: ✅
- Clear privacy policy: ✅
- Secure data handling: ✅
- Rate limiting: ✅

### Privacy Considerations
- Minimal data collection
- No tracking cookies
- Session-based only
- No persistent user profiles
- GDPR-friendly design
