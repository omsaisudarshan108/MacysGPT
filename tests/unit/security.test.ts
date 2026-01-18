// Unit tests for security middleware

import { describe, it, expect } from 'vitest';
import {
  redactPII,
  redactPIIFromObject,
  isAllowedDomain,
  validateSessionId,
} from '../../server/src/middleware/security.js';

describe('Security Middleware', () => {
  describe('redactPII', () => {
    it('should redact credit card numbers', () => {
      expect(redactPII('My card is 4111-1111-1111-1111')).toBe('My card is [CARD_REDACTED]');
      expect(redactPII('Card: 4111 1111 1111 1111')).toBe('Card: [CARD_REDACTED]');
    });

    it('should redact SSN', () => {
      expect(redactPII('SSN: 123-45-6789')).toBe('SSN: [SSN_REDACTED]');
      expect(redactPII('SSN: 123 45 6789')).toBe('SSN: [SSN_REDACTED]');
    });

    it('should redact email addresses', () => {
      expect(redactPII('Email: test@example.com')).toBe('Email: [EMAIL_REDACTED]');
      expect(redactPII('Contact john.doe@company.org for help')).toBe('Contact [EMAIL_REDACTED] for help');
    });

    it('should redact phone numbers', () => {
      expect(redactPII('Call me at 555-123-4567')).toBe('Call me at [PHONE_REDACTED]');
      expect(redactPII('Phone: (555) 123-4567')).toBe('Phone: [PHONE_REDACTED]');
      expect(redactPII('Cell: +1 555-123-4567')).toBe('Cell: [PHONE_REDACTED]');
    });

    it('should redact addresses', () => {
      expect(redactPII('Ship to 123 Main Street')).toBe('Ship to [ADDRESS_REDACTED]');
      expect(redactPII('Located at 456 Oak Avenue')).toBe('Located at [ADDRESS_REDACTED]');
    });

    it('should redact ZIP codes', () => {
      expect(redactPII('ZIP: 12345')).toBe('ZIP: [ZIP_REDACTED]');
      expect(redactPII('ZIP+4: 12345-6789')).toBe('ZIP+4: [ZIP_REDACTED]');
    });

    it('should handle multiple PII in same string', () => {
      const input = 'Email: test@example.com, Phone: 555-123-4567';
      const expected = 'Email: [EMAIL_REDACTED], Phone: [PHONE_REDACTED]';
      expect(redactPII(input)).toBe(expected);
    });

    it('should not modify strings without PII', () => {
      const input = 'Hello, I want to buy a dress';
      expect(redactPII(input)).toBe(input);
    });
  });

  describe('redactPIIFromObject', () => {
    it('should redact PII from object values', () => {
      const input = {
        name: 'John',
        email: 'john@example.com',
        phone: '555-123-4567',
      };

      const result = redactPIIFromObject(input);

      expect(result.name).toBe('John');
      expect(result.email).toBe('[EMAIL_REDACTED]');
      expect(result.phone).toBe('[PHONE_REDACTED]');
    });

    it('should preserve ID fields', () => {
      const input = {
        id: 'abc123',
        cartId: 'cart-456',
        productId: 'prod-789',
        sessionId: 'session-xxx',
      };

      const result = redactPIIFromObject(input);

      expect(result.id).toBe('abc123');
      expect(result.cartId).toBe('cart-456');
      expect(result.productId).toBe('prod-789');
      expect(result.sessionId).toBe('session-xxx');
    });

    it('should handle nested objects', () => {
      const input = {
        user: {
          name: 'John',
          contact: {
            email: 'john@example.com',
          },
        },
      };

      const result = redactPIIFromObject(input);

      expect((result as typeof input).user.contact.email).toBe('[EMAIL_REDACTED]');
    });

    it('should handle arrays', () => {
      const input = ['john@example.com', 'jane@example.com'];
      const result = redactPIIFromObject(input);

      expect(result).toEqual(['[EMAIL_REDACTED]', '[EMAIL_REDACTED]']);
    });
  });

  describe('isAllowedDomain', () => {
    it('should allow OpenAI domains', () => {
      expect(isAllowedDomain('https://chat.openai.com', undefined)).toBe(true);
      expect(isAllowedDomain('https://chatgpt.com', undefined)).toBe(true);
      expect(isAllowedDomain('https://api.openai.com', undefined)).toBe(true);
    });

    it('should allow via referer header', () => {
      expect(isAllowedDomain(undefined, 'https://chat.openai.com/page')).toBe(true);
    });

    // Note: In development mode, all domains are allowed
    // Production tests would need config changes
  });

  describe('validateSessionId', () => {
    it('should accept valid UUIDs', () => {
      expect(validateSessionId('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
      expect(validateSessionId('a1b2c3d4-e5f6-7890-abcd-ef1234567890')).toBe(true);
    });

    it('should accept valid alphanumeric session IDs', () => {
      expect(validateSessionId('abc123xyz789')).toBe(true);
      expect(validateSessionId('session_id_12345678901234567890')).toBe(true);
      expect(validateSessionId('user-session-abc123')).toBe(true);
    });

    it('should reject too short session IDs', () => {
      expect(validateSessionId('short')).toBe(false);
      expect(validateSessionId('abc')).toBe(false);
    });

    it('should reject session IDs with invalid characters', () => {
      expect(validateSessionId('session id with spaces')).toBe(false);
      expect(validateSessionId('session;drop table')).toBe(false);
    });
  });
});
