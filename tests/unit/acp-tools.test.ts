// Unit tests for ACP Tools

import { describe, it, expect, beforeEach } from 'vitest';
import { ACPTools } from '../../server/src/services/acp-tools.js';
import { MockMacysAdapter } from '../../connectors/macys/mock-adapter.js';

describe('ACPTools', () => {
  let adapter: MockMacysAdapter;
  let tools: ACPTools;

  beforeEach(() => {
    adapter = new MockMacysAdapter(
      'https://www.macys.com/checkout',
      'test-secret-key'
    );
    adapter.clearCarts();
    tools = new ACPTools(adapter);
  });

  describe('productSearch', () => {
    it('should return formatted search results', async () => {
      const result = await tools.productSearch({ query: 'dress' });

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.products.length).toBeGreaterThan(0);

      const product = result.data!.products[0]!;
      expect(product.id).toBeDefined();
      expect(product.name).toBeDefined();
      expect(product.brand).toBeDefined();
      expect(product.price).toBeGreaterThan(0);
      expect(product.availableColors).toBeDefined();
      expect(product.availableSizes).toBeDefined();
      expect(typeof product.inStock).toBe('boolean');
    });

    it('should return filters in response', async () => {
      const result = await tools.productSearch({});

      expect(result.data!.filters).toBeDefined();
      expect(result.data!.filters.categories.length).toBeGreaterThan(0);
      expect(result.data!.filters.brands.length).toBeGreaterThan(0);
    });
  });

  describe('productGet', () => {
    it('should return formatted product details', async () => {
      const result = await tools.productGet('prod-001');

      expect(result.success).toBe(true);
      expect(result.data).toBeDefined();
      expect(result.data!.id).toBe('prod-001');
      expect(result.data!.variants.length).toBeGreaterThan(0);

      const variant = result.data!.variants[0]!;
      expect(variant.id).toBeDefined();
      expect(variant.price).toBeGreaterThan(0);
      expect(typeof variant.inStock).toBe('boolean');
    });

    it('should return error for non-existent product', async () => {
      const result = await tools.productGet('non-existent');

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
      expect(result.error!.code).toBe('PRODUCT_NOT_FOUND');
    });
  });

  describe('productCompare', () => {
    it('should return comparison data', async () => {
      const result = await tools.productCompare(['prod-001', 'prod-002']);

      expect(result.success).toBe(true);
      expect(result.data!.products.length).toBe(2);
      expect(result.data!.comparison).toBeDefined();
    });

    it('should reject single product comparison', async () => {
      const result = await tools.productCompare(['prod-001']);

      expect(result.success).toBe(false);
      expect(result.error!.code).toBe('INVALID_REQUEST');
    });

    it('should reject more than 5 products', async () => {
      const result = await tools.productCompare([
        'prod-001', 'prod-002', 'prod-003', 'prod-004', 'prod-005', 'prod-006'
      ]);

      expect(result.success).toBe(false);
      expect(result.error!.code).toBe('INVALID_REQUEST');
    });
  });

  describe('cart operations', () => {
    let cartId: string;

    beforeEach(async () => {
      const result = await tools.cartCreate('test-session-12345678');
      cartId = result.data!.cartId;
    });

    it('should create a cart', async () => {
      const result = await tools.cartCreate('another-session-123');

      expect(result.success).toBe(true);
      expect(result.data!.cartId).toBeDefined();
      expect(result.data!.sessionId).toBe('another-session-123');
    });

    it('should add item to cart', async () => {
      const result = await tools.cartAdd({
        cartId,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 2,
      });

      expect(result.success).toBe(true);
      expect(result.data!.itemAdded.productName).toBeDefined();
      expect(result.data!.itemAdded.quantity).toBe(2);
      expect(result.data!.cartSummary.itemCount).toBe(2);
    });

    it('should get cart summary', async () => {
      await tools.cartAdd({
        cartId,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const result = await tools.cartSummary(cartId);

      expect(result.success).toBe(true);
      expect(result.data!.items.length).toBe(1);
      expect(result.data!.subtotal).toBeGreaterThan(0);
      expect(result.data!.total).toBeGreaterThan(0);
    });

    it('should update quantity', async () => {
      await tools.cartAdd({
        cartId,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const summary = await tools.cartSummary(cartId);
      const itemId = summary.data!.items[0]!.itemId;

      const result = await tools.cartUpdateQty({
        cartId,
        itemId,
        quantity: 5,
      });

      expect(result.success).toBe(true);
      expect(result.data!.itemUpdated.newQuantity).toBe(5);
    });

    it('should remove item', async () => {
      await tools.cartAdd({
        cartId,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const summary = await tools.cartSummary(cartId);
      const itemId = summary.data!.items[0]!.itemId;

      const result = await tools.cartRemove({ cartId, itemId });

      expect(result.success).toBe(true);
      expect(result.data!.itemRemoved).toBe(true);
      expect(result.data!.cartSummary.itemCount).toBe(0);
    });

    it('should apply promo code', async () => {
      await tools.cartAdd({
        cartId,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const result = await tools.cartApplyPromo({
        cartId,
        promoCode: 'SAVE20',
      });

      expect(result.success).toBe(true);
      expect(result.data!.promoApplied.code).toBe('SAVE20');
      expect(result.data!.promoApplied.discount).toBeGreaterThan(0);
    });
  });

  describe('checkoutHandoff', () => {
    it('should generate checkout URL', async () => {
      const cartResult = await tools.cartCreate('test-session-12345678');
      const cartId = cartResult.data!.cartId;

      await tools.cartAdd({
        cartId,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const result = await tools.checkoutHandoff({ cartId });

      expect(result.success).toBe(true);
      expect(result.data!.handoffId).toBeDefined();
      expect(result.data!.checkoutUrl).toContain('macys.com');
      expect(result.data!.instructions).toBeDefined();
    });

    it('should return error for non-existent cart', async () => {
      const result = await tools.checkoutHandoff({
        cartId: '00000000-0000-0000-0000-000000000000',
      });

      expect(result.success).toBe(false);
      expect(result.error!.code).toBe('CART_NOT_FOUND');
    });
  });

  describe('policyExplain', () => {
    it('should return policy information', async () => {
      const result = await tools.policyExplain({ policyType: 'return' });

      expect(result.success).toBe(true);
      expect(result.data!.policyType).toBe('return');
      expect(result.data!.title).toBeDefined();
      expect(result.data!.summary).toBeDefined();
      expect(result.data!.details).toBeDefined();
    });

    it('should return error for unknown policy', async () => {
      const result = await tools.policyExplain({ policyType: 'unknown' as never });

      expect(result.success).toBe(false);
      expect(result.error!.code).toBe('POLICY_NOT_FOUND');
    });
  });

  describe('promotionsList', () => {
    it('should return active promotions', async () => {
      const result = await tools.promotionsList();

      expect(result.success).toBe(true);
      expect(result.data!.promotions.length).toBeGreaterThan(0);

      const promo = result.data!.promotions[0]!;
      expect(promo.code).toBeDefined();
      expect(promo.name).toBeDefined();
      expect(promo.description).toBeDefined();
    });
  });

  describe('telemetryLog', () => {
    it('should log events without error', async () => {
      const result = await tools.telemetryLog({
        sessionId: 'test-session',
        eventType: 'test_event',
        toolName: 'test',
      });

      expect(result.success).toBe(true);
      expect(result.data!.logged).toBe(true);
    });
  });
});
