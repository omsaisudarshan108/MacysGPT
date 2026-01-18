// Unit tests for the Mock Macy's Adapter

import { describe, it, expect, beforeEach } from 'vitest';
import { MockMacysAdapter } from '../../connectors/macys/mock-adapter.js';
import {
  ProductNotFoundError,
  CartNotFoundError,
  InsufficientInventoryError,
  InvalidPromoCodeError,
} from '../../connectors/macys/types.js';

describe('MockMacysAdapter', () => {
  let adapter: MockMacysAdapter;

  beforeEach(() => {
    adapter = new MockMacysAdapter(
      'https://www.macys.com/checkout',
      'test-secret-key'
    );
    adapter.clearCarts();
    adapter.clearHandoffs();
  });

  describe('Product Search', () => {
    it('should return all products when no filters are applied', async () => {
      const result = await adapter.searchProducts({});

      expect(result.products.length).toBeGreaterThan(0);
      expect(result.total).toBe(20); // 20 mock products
      expect(result.page).toBe(1);
    });

    it('should filter by query text', async () => {
      const result = await adapter.searchProducts({ query: 'dress' });

      expect(result.products.every(p =>
        p.name.toLowerCase().includes('dress') ||
        p.description.toLowerCase().includes('dress')
      )).toBe(true);
    });

    it('should filter by category', async () => {
      const result = await adapter.searchProducts({ category: 'Womens' });

      expect(result.products.every(p => p.category === 'Womens')).toBe(true);
    });

    it('should filter by brand', async () => {
      const result = await adapter.searchProducts({ brand: 'Calvin Klein' });

      expect(result.products.every(p => p.brand === 'Calvin Klein')).toBe(true);
    });

    it('should filter by price range', async () => {
      const result = await adapter.searchProducts({ minPrice: 100, maxPrice: 200 });

      expect(result.products.every(p => p.basePrice >= 100 && p.basePrice <= 200)).toBe(true);
    });

    it('should filter by color', async () => {
      const result = await adapter.searchProducts({ color: 'black' });

      expect(result.products.every(p =>
        p.variants.some(v => v.color?.toLowerCase().includes('black') && v.isAvailable)
      )).toBe(true);
    });

    it('should filter in-stock items only', async () => {
      const result = await adapter.searchProducts({ inStock: true });

      expect(result.products.every(p =>
        p.variants.some(v => v.isAvailable && v.inventoryCount > 0)
      )).toBe(true);
    });

    it('should sort by price ascending', async () => {
      const result = await adapter.searchProducts({ sortBy: 'price_asc' });

      for (let i = 1; i < result.products.length; i++) {
        const prev = result.products[i - 1];
        const current = result.products[i];
        expect(prev!.basePrice).toBeLessThanOrEqual(current!.basePrice);
      }
    });

    it('should sort by price descending', async () => {
      const result = await adapter.searchProducts({ sortBy: 'price_desc' });

      for (let i = 1; i < result.products.length; i++) {
        const prev = result.products[i - 1];
        const current = result.products[i];
        expect(prev!.basePrice).toBeGreaterThanOrEqual(current!.basePrice);
      }
    });

    it('should handle pagination', async () => {
      const page1 = await adapter.searchProducts({ page: 1, limit: 5 });
      const page2 = await adapter.searchProducts({ page: 2, limit: 5 });

      expect(page1.products.length).toBe(5);
      expect(page2.products.length).toBe(5);
      expect(page1.products[0]!.id).not.toBe(page2.products[0]!.id);
      expect(page1.hasMore).toBe(true);
    });

    it('should return facets', async () => {
      const result = await adapter.searchProducts({});

      expect(result.facets.categories.length).toBeGreaterThan(0);
      expect(result.facets.brands.length).toBeGreaterThan(0);
      expect(result.facets.priceRanges.length).toBeGreaterThan(0);
    });
  });

  describe('Get Product', () => {
    it('should return a product by ID', async () => {
      const product = await adapter.getProduct('prod-001');

      expect(product).not.toBeNull();
      expect(product!.id).toBe('prod-001');
      expect(product!.name).toBeTruthy();
      expect(product!.variants.length).toBeGreaterThan(0);
    });

    it('should return null for non-existent product', async () => {
      const product = await adapter.getProduct('non-existent');

      expect(product).toBeNull();
    });
  });

  describe('Compare Products', () => {
    it('should compare multiple products', async () => {
      const result = await adapter.compareProducts(['prod-001', 'prod-002']);

      expect(result.products.length).toBe(2);
      expect(result.comparison.attributes.length).toBeGreaterThan(0);
    });

    it('should throw error for non-existent products', async () => {
      await expect(
        adapter.compareProducts(['non-existent-1', 'non-existent-2'])
      ).rejects.toThrow(ProductNotFoundError);
    });
  });

  describe('Cart Operations', () => {
    it('should create a new cart', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session-123' });

      expect(cart.id).toBeTruthy();
      expect(cart.sessionId).toBe('test-session-123');
      expect(cart.items).toEqual([]);
      expect(cart.total).toBe(0);
    });

    it('should add item to cart', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      const updatedCart = await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 2,
      });

      expect(updatedCart.items.length).toBe(1);
      expect(updatedCart.items[0]!.quantity).toBe(2);
      expect(updatedCart.itemCount).toBe(2);
      expect(updatedCart.subtotal).toBeGreaterThan(0);
    });

    it('should throw error when adding to non-existent cart', async () => {
      await expect(
        adapter.addToCart({
          cartId: 'non-existent-cart',
          productId: 'prod-001',
          variantId: 'var-001-1',
          quantity: 1,
        })
      ).rejects.toThrow(CartNotFoundError);
    });

    it('should throw error for insufficient inventory', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await expect(
        adapter.addToCart({
          cartId: cart.id,
          productId: 'prod-001',
          variantId: 'var-001-1',
          quantity: 9999, // More than available
        })
      ).rejects.toThrow(InsufficientInventoryError);
    });

    it('should update item quantity', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const itemId = (await adapter.getCart(cart.id))!.items[0]!.id;

      const updatedCart = await adapter.updateCartQuantity({
        cartId: cart.id,
        itemId,
        quantity: 3,
      });

      expect(updatedCart.items[0]!.quantity).toBe(3);
    });

    it('should remove item from cart', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const itemId = (await adapter.getCart(cart.id))!.items[0]!.id;

      const updatedCart = await adapter.removeFromCart({
        cartId: cart.id,
        itemId,
      });

      expect(updatedCart.items.length).toBe(0);
    });

    it('should apply promo code', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const updatedCart = await adapter.applyPromoCode({
        cartId: cart.id,
        promoCode: 'SAVE20',
      });

      expect(updatedCart.promoCode).toBe('SAVE20');
      expect(updatedCart.promoDiscount).toBeGreaterThan(0);
      expect(updatedCart.discount).toBeGreaterThan(0);
    });

    it('should throw error for invalid promo code', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      await expect(
        adapter.applyPromoCode({
          cartId: cart.id,
          promoCode: 'INVALID',
        })
      ).rejects.toThrow(InvalidPromoCodeError);
    });

    it('should calculate tax correctly', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const updatedCart = await adapter.getCart(cart.id);

      // Tax should be 8% of (subtotal - discount)
      const expectedTax = (updatedCart!.subtotal - updatedCart!.discount) * 0.08;
      expect(updatedCart!.tax).toBeCloseTo(expectedTax, 2);
    });
  });

  describe('Checkout Handoff', () => {
    it('should create checkout handoff', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await adapter.addToCart({
        cartId: cart.id,
        productId: 'prod-001',
        variantId: 'var-001-1',
        quantity: 1,
      });

      const handoff = await adapter.createCheckoutHandoff({ cartId: cart.id });

      expect(handoff.id).toBeTruthy();
      expect(handoff.handoffToken).toBeTruthy();
      expect(handoff.handoffUrl).toContain('macys.com/checkout');
      expect(handoff.status).toBe('pending');
      expect(new Date(handoff.expiresAt).getTime()).toBeGreaterThan(Date.now());
    });

    it('should throw error for empty cart checkout', async () => {
      const cart = await adapter.createCart({ sessionId: 'test-session' });

      await expect(
        adapter.createCheckoutHandoff({ cartId: cart.id })
      ).rejects.toThrow('Cannot checkout with empty cart');
    });
  });

  describe('Policies', () => {
    it('should return return policy', async () => {
      const policy = await adapter.getPolicy({ policyType: 'return' });

      expect(policy).not.toBeNull();
      expect(policy!.policyType).toBe('return');
      expect(policy!.title).toBeTruthy();
      expect(policy!.summary).toBeTruthy();
      expect(policy!.fullText).toBeTruthy();
    });

    it('should return shipping policy', async () => {
      const policy = await adapter.getPolicy({ policyType: 'shipping' });

      expect(policy).not.toBeNull();
      expect(policy!.policyType).toBe('shipping');
    });

    it('should return null for unknown policy type', async () => {
      const policy = await adapter.getPolicy({ policyType: 'unknown' as never });

      expect(policy).toBeNull();
    });
  });

  describe('Promotions', () => {
    it('should return active promotions', async () => {
      const promotions = await adapter.getActivePromotions();

      expect(promotions.length).toBeGreaterThan(0);
      expect(promotions.every(p => p.isActive)).toBe(true);
    });

    it('should filter promotions by category', async () => {
      const promotions = await adapter.getActivePromotions('Beauty');

      expect(promotions.length).toBeGreaterThan(0);
      expect(promotions.some(p => p.code === 'BEAUTY15')).toBe(true);
    });
  });

  describe('Telemetry', () => {
    it('should log telemetry events', async () => {
      await adapter.logTelemetry({
        sessionId: 'test-session',
        eventType: 'product_view',
        toolName: 'product.get',
        status: 'success',
      });

      const logs = adapter.getTelemetryLogs();
      expect(logs.length).toBe(1);
      expect(logs[0]!.eventType).toBe('product_view');
    });
  });
});
