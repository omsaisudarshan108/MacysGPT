# STRIDE-Lite Threat Model

This document provides a threat analysis of MacysGPT using the STRIDE methodology.

## System Overview

```
┌─────────────┐    HTTPS    ┌─────────────┐    Internal    ┌─────────────┐
│             │────────────▶│             │───────────────▶│             │
│  ChatGPT    │             │  MacysGPT   │                │  Macy's     │
│  (OpenAI)   │◀────────────│  API        │◀───────────────│  Adapter    │
│             │             │             │                │             │
└─────────────┘             └─────────────┘                └─────────────┘
                                   │
                                   ▼
                            ┌─────────────┐
                            │  Postgres   │
                            │  Redis      │
                            └─────────────┘
```

## STRIDE Analysis

### S - Spoofing

#### Threat: Malicious Origin Spoofing
- **Description**: Attacker sends requests with forged Origin/Referer headers
- **Impact**: Unauthorized API access
- **Likelihood**: Medium
- **Mitigation**: Domain allowlist validation
- **Status**: ✅ Mitigated

#### Threat: Session Hijacking
- **Description**: Attacker steals/guesses session ID to access cart
- **Impact**: Cart manipulation, data exposure
- **Likelihood**: Low (session IDs are UUIDs)
- **Mitigation**:
  - Cryptographically random session IDs
  - Session ID validation
  - 24-hour expiration
- **Status**: ✅ Mitigated

#### Threat: Checkout URL Theft
- **Description**: Attacker steals checkout handoff URL
- **Impact**: Could view cart contents
- **Likelihood**: Low
- **Mitigation**:
  - HMAC-signed tokens
  - 30-minute expiration
  - Single-use tracking
- **Status**: ✅ Mitigated

### T - Tampering

#### Threat: Cart Manipulation via API
- **Description**: Attacker modifies cart without proper authorization
- **Impact**: Price manipulation, unauthorized items
- **Likelihood**: Low
- **Mitigation**:
  - Cart scoped to session ID
  - Server-side price calculation
  - Inventory validation
- **Status**: ✅ Mitigated

#### Threat: Request Parameter Tampering
- **Description**: Attacker modifies request parameters
- **Impact**: SQL injection, logic bypass
- **Likelihood**: Medium
- **Mitigation**:
  - Zod schema validation
  - Parameterized queries
  - Type coercion
- **Status**: ✅ Mitigated

#### Threat: Promo Code Abuse
- **Description**: Attacker tries invalid/expired promo codes
- **Impact**: Unauthorized discounts
- **Likelihood**: High
- **Mitigation**:
  - Server-side validation
  - Date range enforcement
  - Category restrictions
- **Status**: ✅ Mitigated

### R - Repudiation

#### Threat: Untracked Actions
- **Description**: Actions performed without audit trail
- **Impact**: Cannot investigate issues
- **Likelihood**: Medium
- **Mitigation**:
  - Telemetry logging
  - Request logging
  - Hashed IP tracking
- **Status**: ✅ Mitigated

#### Threat: Cart Modification Disputes
- **Description**: User claims they didn't add item
- **Impact**: Support burden
- **Likelihood**: Low
- **Mitigation**:
  - GPT requires confirmation
  - Action logging
  - Session tracking
- **Status**: ✅ Mitigated

### I - Information Disclosure

#### Threat: PII in Responses
- **Description**: User PII included in API responses
- **Impact**: Privacy violation
- **Likelihood**: Medium
- **Mitigation**:
  - PII redaction middleware
  - Pattern-based detection
  - Response sanitization
- **Status**: ✅ Mitigated

#### Threat: PII in Logs
- **Description**: Sensitive data written to logs
- **Impact**: Data breach via log access
- **Likelihood**: Medium
- **Mitigation**:
  - PII redaction before logging
  - IP hashing
  - Minimal logging in production
- **Status**: ✅ Mitigated

#### Threat: Error Message Leakage
- **Description**: Detailed errors expose internals
- **Impact**: Information for attackers
- **Likelihood**: Medium
- **Mitigation**:
  - Generic error messages in production
  - No stack traces exposed
  - Structured error codes
- **Status**: ✅ Mitigated

#### Threat: Inventory Information Exposure
- **Description**: Exact inventory counts visible
- **Impact**: Competitive intelligence
- **Likelihood**: Low
- **Mitigation**:
  - Only show "in stock" boolean to GPT
  - Exact counts for internal use
- **Status**: ⚠️ Partially Mitigated

### D - Denial of Service

#### Threat: API Rate Abuse
- **Description**: Attacker floods API with requests
- **Impact**: Service unavailability
- **Likelihood**: Medium
- **Mitigation**:
  - Rate limiting (100 req/min)
  - Per-session/IP tracking
  - 429 responses
- **Status**: ✅ Mitigated

#### Threat: Large Payload Attacks
- **Description**: Attacker sends oversized requests
- **Impact**: Memory exhaustion
- **Likelihood**: Medium
- **Mitigation**:
  - Fastify default body limits
  - Pagination limits (50 items)
  - Comparison limits (5 products)
- **Status**: ✅ Mitigated

#### Threat: Cart Bloat
- **Description**: Creating many carts or adding many items
- **Impact**: Resource exhaustion
- **Likelihood**: Low
- **Mitigation**:
  - Cart expiration (24 hours)
  - Quantity limits (99 per item)
  - Rate limiting on cart operations
- **Status**: ✅ Mitigated

### E - Elevation of Privilege

#### Threat: Accessing Other Users' Carts
- **Description**: Attacker accesses cart by guessing ID
- **Impact**: Privacy violation, cart manipulation
- **Likelihood**: Very Low (UUIDs)
- **Mitigation**:
  - UUID v4 cart IDs
  - Session-scoped carts
  - No enumeration possible
- **Status**: ✅ Mitigated

#### Threat: Admin Function Access
- **Description**: User accesses admin functionality
- **Impact**: System compromise
- **Likelihood**: N/A
- **Mitigation**:
  - No admin endpoints exposed
  - All endpoints are user-scoped
- **Status**: ✅ Not Applicable

#### Threat: Prompt Injection
- **Description**: Malicious prompts manipulate GPT behavior
- **Impact**: Unintended actions, policy bypass
- **Likelihood**: Medium
- **Mitigation**:
  - Clear GPT instructions
  - Tool validation
  - Confirmation requirements
  - No destructive operations
- **Status**: ⚠️ GPT-Level Mitigation

## Risk Matrix

| Threat | Likelihood | Impact | Risk Level | Status |
|--------|------------|--------|------------|--------|
| Origin Spoofing | Medium | Medium | Medium | ✅ |
| Session Hijacking | Low | High | Medium | ✅ |
| Checkout URL Theft | Low | Low | Low | ✅ |
| Cart Manipulation | Low | Medium | Low | ✅ |
| Parameter Tampering | Medium | High | High | ✅ |
| Promo Code Abuse | High | Low | Medium | ✅ |
| Untracked Actions | Medium | Low | Low | ✅ |
| PII in Responses | Medium | High | High | ✅ |
| PII in Logs | Medium | High | High | ✅ |
| Error Leakage | Medium | Low | Low | ✅ |
| Inventory Exposure | Low | Low | Low | ⚠️ |
| Rate Abuse | Medium | Medium | Medium | ✅ |
| Large Payloads | Medium | Medium | Medium | ✅ |
| Cart Bloat | Low | Low | Low | ✅ |
| Cross-Cart Access | Very Low | High | Low | ✅ |
| Prompt Injection | Medium | Medium | Medium | ⚠️ |

## Attack Scenarios

### Scenario 1: Competitor Intelligence
**Attacker Goal**: Extract full product catalog and pricing
**Attack Vector**: Automated API calls to product.search
**Mitigations**:
- Rate limiting prevents bulk extraction
- No internal SKUs exposed
- Pagination limits data per request

### Scenario 2: Cart Abandonment Fraud
**Attacker Goal**: Create carts to reserve inventory
**Attack Vector**: Create many carts, add items, abandon
**Mitigations**:
- 24-hour cart expiration
- Inventory not hard-reserved until checkout
- Rate limiting on cart creation

### Scenario 3: Price Manipulation
**Attacker Goal**: Get items at lower price
**Attack Vector**: Modify cart totals in request
**Mitigations**:
- Server-side price calculation
- Prices from adapter only
- No client-submitted pricing

### Scenario 4: PII Harvesting
**Attacker Goal**: Extract user data
**Attack Vector**: Monitor responses for PII
**Mitigations**:
- PII redaction on all responses
- No user profiles stored
- Session-only data

## Recommendations

### Immediate
1. ✅ Implement all current mitigations
2. ⚠️ Add inventory obfuscation (show ranges instead of counts)
3. ⚠️ Enhance prompt injection defenses

### Short-term
1. Add WAF (Web Application Firewall)
2. Implement anomaly detection
3. Add request signing for GPT actions

### Long-term
1. Regular penetration testing
2. Bug bounty program
3. SOC2 compliance audit

## Conclusion

MacysGPT has been designed with security as a primary concern. The STRIDE analysis shows that most threat vectors have been addressed through:

- Domain allowlisting
- Rate limiting
- PII redaction
- Input validation
- Secure session management
- Cryptographic handoff tokens

Remaining areas for improvement:
- Inventory count obfuscation
- Additional prompt injection defenses
- Third-party security audit
