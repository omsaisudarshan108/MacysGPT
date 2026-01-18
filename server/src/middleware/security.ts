// Security middleware: PII redaction, domain allowlist, request validation

import type { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify';
import { config } from '../config/index.js';

// PII patterns for redaction
const PII_PATTERNS = [
  // Credit card numbers (various formats)
  { pattern: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g, replacement: '[CARD_REDACTED]' },
  // SSN
  { pattern: /\b\d{3}[-\s]?\d{2}[-\s]?\d{4}\b/g, replacement: '[SSN_REDACTED]' },
  // Email addresses
  { pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, replacement: '[EMAIL_REDACTED]' },
  // Phone numbers (US formats)
  { pattern: /\b(?:\+1[-\s]?)?\(?\d{3}\)?[-\s]?\d{3}[-\s]?\d{4}\b/g, replacement: '[PHONE_REDACTED]' },
  // Physical addresses (basic pattern)
  { pattern: /\b\d+\s+[\w\s]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|way|place|pl)\b/gi, replacement: '[ADDRESS_REDACTED]' },
  // ZIP codes
  { pattern: /\b\d{5}(?:-\d{4})?\b/g, replacement: '[ZIP_REDACTED]' },
];

/**
 * Redact PII from a string
 */
export function redactPII(input: string): string {
  if (!config.security.piiRedactionEnabled) {
    return input;
  }

  let result = input;
  for (const { pattern, replacement } of PII_PATTERNS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

/**
 * Deep redact PII from an object
 */
export function redactPIIFromObject<T>(obj: T): T {
  if (!config.security.piiRedactionEnabled) {
    return obj;
  }

  if (typeof obj === 'string') {
    return redactPII(obj) as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => redactPIIFromObject(item)) as T;
  }

  if (obj !== null && typeof obj === 'object') {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      // Skip redaction for specific keys that shouldn't be modified
      if (['id', 'cartId', 'productId', 'variantId', 'sessionId', 'handoffId'].includes(key)) {
        result[key] = value;
      } else {
        result[key] = redactPIIFromObject(value);
      }
    }
    return result as T;
  }

  return obj;
}

/**
 * Domain allowlist validation
 */
export function isAllowedDomain(origin: string | undefined, referer: string | undefined): boolean {
  // In development, allow all origins
  if (config.env === 'development') {
    return true;
  }

  const allowedDomains = config.security.allowedDomains;

  // Check origin header
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (allowedDomains.some((domain) => originUrl.hostname.endsWith(domain))) {
        return true;
      }
    } catch {
      // Invalid URL
    }
  }

  // Check referer header
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (allowedDomains.some((domain) => refererUrl.hostname.endsWith(domain))) {
        return true;
      }
    } catch {
      // Invalid URL
    }
  }

  return false;
}

/**
 * Register security hooks on Fastify instance
 */
export function registerSecurityHooks(fastify: FastifyInstance): void {
  // Domain allowlist check (skip in development)
  fastify.addHook('preHandler', async (request: FastifyRequest, reply: FastifyReply) => {
    // Skip check for health endpoints
    if (request.url === '/health' || request.url === '/') {
      return;
    }

    const origin = request.headers['origin'];
    const referer = request.headers['referer'];

    if (!isAllowedDomain(origin, referer)) {
      // Log the blocked request
      request.log.warn({
        msg: 'Blocked request from unauthorized domain',
        origin,
        referer,
        ip: request.ip,
      });

      // In production, block the request
      if (config.env === 'production') {
        return reply.status(403).send({
          error: 'Forbidden',
          message: 'Request origin not allowed',
        });
      }
    }
  });

  // PII redaction for responses
  fastify.addHook('onSend', async (request: FastifyRequest, _reply: FastifyReply, payload: unknown) => {
    if (!config.security.piiRedactionEnabled) {
      return payload;
    }

    // Only redact JSON responses
    if (typeof payload === 'string') {
      try {
        const parsed = JSON.parse(payload);
        const redacted = redactPIIFromObject(parsed);
        return JSON.stringify(redacted);
      } catch {
        // Not JSON, return as-is
        return payload;
      }
    }

    return payload;
  });

  // Log request completion with timing
  fastify.addHook('onResponse', async (request: FastifyRequest, reply: FastifyReply) => {
    request.log.info({
      msg: 'Request completed',
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      responseTime: reply.elapsedTime,
    });
  });
}

/**
 * Validate and sanitize session ID
 */
export function validateSessionId(sessionId: string): boolean {
  // Session IDs should be UUIDs or similar safe formats
  const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  const alphanumPattern = /^[a-zA-Z0-9_-]{10,64}$/;

  return uuidPattern.test(sessionId) || alphanumPattern.test(sessionId);
}

/**
 * Hash IP address for logging (privacy-preserving)
 */
export function hashIpAddress(ip: string): string {
  const crypto = require('crypto');
  return crypto
    .createHash('sha256')
    .update(ip + config.checkout.handoffSecret) // Salt with secret
    .digest('hex')
    .substring(0, 16);
}

/**
 * Security headers configuration
 */
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};
