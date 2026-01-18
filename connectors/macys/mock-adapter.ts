// Mock implementation of the Macy's adapter interface

import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import type {
  MacysAdapter,
  Product,
  ProductVariant,
  ProductSearchParams,
  ProductSearchResult,
  ProductCompareResult,
  Cart,
  CartItem,
  CartCreateParams,
  CartAddParams,
  CartRemoveParams,
  CartUpdateQtyParams,
  CartApplyPromoParams,
  CheckoutHandoff,
  CheckoutHandoffParams,
  Policy,
  PolicyExplainParams,
  Promotion,
  TelemetryEvent,
  SearchFacets,
  ComparisonMatrix,
} from './types.js';
import {
  ProductNotFoundError,
  CartNotFoundError,
  InsufficientInventoryError,
  InvalidPromoCodeError,
} from './types.js';
import {
  mockProducts,
  mockPromotions,
  mockPolicies,
  getProductById,
  getPromotionByCode,
  getPolicyByType,
} from './mock-catalog.js';

// In-memory storage for carts (in production, this would use Redis/Postgres)
const cartStore = new Map<string, Cart>();
const handoffStore = new Map<string, CheckoutHandoff>();
const telemetryStore: TelemetryEvent[] = [];

export class MockMacysAdapter implements MacysAdapter {
  private checkoutBaseUrl: string;
  private checkoutSecret: string;

  constructor(checkoutBaseUrl: string, checkoutSecret: string) {
    this.checkoutBaseUrl = checkoutBaseUrl;
    this.checkoutSecret = checkoutSecret;
  }

  // Product Operations
  async searchProducts(params: ProductSearchParams): Promise<ProductSearchResult> {
    let filtered = [...mockProducts];

    // Text search
    if (params.query) {
      const query = params.query.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (params.category) {
      filtered = filtered.filter(
        (p) => p.category.toLowerCase() === params.category!.toLowerCase()
      );
    }

    // Brand filter
    if (params.brand) {
      filtered = filtered.filter(
        (p) => p.brand.toLowerCase() === params.brand!.toLowerCase()
      );
    }

    // Price range filter
    if (params.minPrice !== undefined) {
      filtered = filtered.filter((p) => p.basePrice >= params.minPrice!);
    }
    if (params.maxPrice !== undefined) {
      filtered = filtered.filter((p) => p.basePrice <= params.maxPrice!);
    }

    // Size filter
    if (params.size) {
      filtered = filtered.filter((p) =>
        p.variants.some(
          (v) => v.size?.toLowerCase() === params.size!.toLowerCase() && v.isAvailable
        )
      );
    }

    // Color filter
    if (params.color) {
      filtered = filtered.filter((p) =>
        p.variants.some(
          (v) => v.color?.toLowerCase().includes(params.color!.toLowerCase()) && v.isAvailable
        )
      );
    }

    // In stock filter
    if (params.inStock) {
      filtered = filtered.filter((p) => p.variants.some((v) => v.isAvailable && v.inventoryCount > 0));
    }

    // Sorting
    switch (params.sortBy) {
      case 'price_asc':
        filtered.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case 'price_desc':
        filtered.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case 'newest':
        // In mock, just reverse the order
        filtered.reverse();
        break;
      default:
        // relevance - keep the order from text search
        break;
    }

    // Pagination
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const startIndex = (page - 1) * limit;
    const paginatedProducts = filtered.slice(startIndex, startIndex + limit);

    // Build facets
    const facets = this.buildFacets(filtered);

    return {
      products: paginatedProducts,
      total: filtered.length,
      page,
      limit,
      hasMore: startIndex + limit < filtered.length,
      facets,
    };
  }

  private buildFacets(products: Product[]): SearchFacets {
    const categoryCount = new Map<string, number>();
    const brandCount = new Map<string, number>();
    const sizeCount = new Map<string, number>();
    const colorCount = new Map<string, number>();

    for (const product of products) {
      categoryCount.set(product.category, (categoryCount.get(product.category) ?? 0) + 1);
      brandCount.set(product.brand, (brandCount.get(product.brand) ?? 0) + 1);

      for (const variant of product.variants) {
        if (variant.size) {
          sizeCount.set(variant.size, (sizeCount.get(variant.size) ?? 0) + 1);
        }
        if (variant.color) {
          colorCount.set(variant.color, (colorCount.get(variant.color) ?? 0) + 1);
        }
      }
    }

    return {
      categories: Array.from(categoryCount.entries()).map(([value, count]) => ({ value, count })),
      brands: Array.from(brandCount.entries()).map(([value, count]) => ({ value, count })),
      sizes: Array.from(sizeCount.entries()).map(([value, count]) => ({ value, count })),
      colors: Array.from(colorCount.entries()).map(([value, count]) => ({ value, count })),
      priceRanges: [
        { min: 0, max: 50, count: products.filter((p) => p.basePrice <= 50).length },
        { min: 50, max: 100, count: products.filter((p) => p.basePrice > 50 && p.basePrice <= 100).length },
        { min: 100, max: 250, count: products.filter((p) => p.basePrice > 100 && p.basePrice <= 250).length },
        { min: 250, max: 500, count: products.filter((p) => p.basePrice > 250 && p.basePrice <= 500).length },
        { min: 500, max: Infinity, count: products.filter((p) => p.basePrice > 500).length },
      ],
    };
  }

  async getProduct(productId: string): Promise<Product | null> {
    return getProductById(productId) ?? null;
  }

  async compareProducts(productIds: string[]): Promise<ProductCompareResult> {
    const products = productIds
      .map((id) => getProductById(id))
      .filter((p): p is Product => p !== undefined);

    if (products.length === 0) {
      throw new ProductNotFoundError(productIds[0] ?? 'unknown');
    }

    // Build comparison matrix
    const attributes = ['Brand', 'Price', 'Rating', 'Reviews', 'Available Colors', 'Available Sizes'];
    const values: ComparisonMatrix['values'] = {};

    for (const attr of attributes) {
      values[attr] = {};
      for (const product of products) {
        switch (attr) {
          case 'Brand':
            values[attr][product.id] = product.brand;
            break;
          case 'Price':
            values[attr][product.id] = `$${product.basePrice.toFixed(2)}`;
            break;
          case 'Rating':
            values[attr][product.id] = product.rating ?? 'N/A';
            break;
          case 'Reviews':
            values[attr][product.id] = product.reviewCount;
            break;
          case 'Available Colors':
            values[attr][product.id] = [...new Set(product.variants.map((v) => v.color).filter(Boolean))].join(', ');
            break;
          case 'Available Sizes':
            values[attr][product.id] = [...new Set(product.variants.map((v) => v.size).filter(Boolean))].join(', ');
            break;
        }
      }
    }

    return {
      products,
      comparison: { attributes, values },
    };
  }

  // Cart Operations
  async createCart(params: CartCreateParams): Promise<Cart> {
    const now = new Date();
    const cart: Cart = {
      id: uuidv4(),
      sessionId: params.sessionId,
      items: [],
      subtotal: 0,
      discount: 0,
      tax: 0,
      total: 0,
      itemCount: 0,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000), // 24 hours
    };

    cartStore.set(cart.id, cart);
    return cart;
  }

  async getCart(cartId: string): Promise<Cart | null> {
    return cartStore.get(cartId) ?? null;
  }

  async addToCart(params: CartAddParams): Promise<Cart> {
    const cart = cartStore.get(params.cartId);
    if (!cart) {
      throw new CartNotFoundError(params.cartId);
    }

    const product = getProductById(params.productId);
    if (!product) {
      throw new ProductNotFoundError(params.productId);
    }

    let variant: ProductVariant | undefined;
    if (params.variantId) {
      variant = product.variants.find((v) => v.id === params.variantId);
      if (!variant) {
        throw new ProductNotFoundError(`Variant ${params.variantId}`);
      }
      if (!variant.isAvailable || variant.inventoryCount < params.quantity) {
        throw new InsufficientInventoryError(
          params.variantId,
          params.quantity,
          variant.inventoryCount
        );
      }
    }

    // Check if item already in cart
    const existingItem = cart.items.find(
      (item) => item.productId === params.productId && item.variantId === params.variantId
    );

    const unitPrice = product.basePrice + (variant?.priceModifier ?? 0);

    if (existingItem) {
      existingItem.quantity += params.quantity;
      existingItem.totalPrice = existingItem.quantity * unitPrice;
    } else {
      const newItem: CartItem = {
        id: uuidv4(),
        productId: params.productId,
        variantId: params.variantId,
        product,
        variant,
        quantity: params.quantity,
        unitPrice,
        totalPrice: params.quantity * unitPrice,
      };
      cart.items.push(newItem);
    }

    this.recalculateCart(cart);
    cart.updatedAt = new Date();

    return cart;
  }

  async removeFromCart(params: CartRemoveParams): Promise<Cart> {
    const cart = cartStore.get(params.cartId);
    if (!cart) {
      throw new CartNotFoundError(params.cartId);
    }

    const itemIndex = cart.items.findIndex((item) => item.id === params.itemId);
    if (itemIndex === -1) {
      throw new ProductNotFoundError(`Cart item ${params.itemId}`);
    }

    cart.items.splice(itemIndex, 1);
    this.recalculateCart(cart);
    cart.updatedAt = new Date();

    return cart;
  }

  async updateCartQuantity(params: CartUpdateQtyParams): Promise<Cart> {
    const cart = cartStore.get(params.cartId);
    if (!cart) {
      throw new CartNotFoundError(params.cartId);
    }

    const item = cart.items.find((i) => i.id === params.itemId);
    if (!item) {
      throw new ProductNotFoundError(`Cart item ${params.itemId}`);
    }

    if (params.quantity <= 0) {
      return this.removeFromCart({ cartId: params.cartId, itemId: params.itemId });
    }

    // Check inventory
    if (item.variant && item.variant.inventoryCount < params.quantity) {
      throw new InsufficientInventoryError(
        item.variant.id,
        params.quantity,
        item.variant.inventoryCount
      );
    }

    item.quantity = params.quantity;
    item.totalPrice = item.quantity * item.unitPrice;

    this.recalculateCart(cart);
    cart.updatedAt = new Date();

    return cart;
  }

  async applyPromoCode(params: CartApplyPromoParams): Promise<Cart> {
    const cart = cartStore.get(params.cartId);
    if (!cart) {
      throw new CartNotFoundError(params.cartId);
    }

    const promo = getPromotionByCode(params.promoCode);
    if (!promo) {
      throw new InvalidPromoCodeError(params.promoCode, 'Code not found or expired');
    }

    const now = new Date();
    if (now < promo.startsAt || now > promo.endsAt) {
      throw new InvalidPromoCodeError(params.promoCode, 'Code is not currently valid');
    }

    if (cart.subtotal < promo.minPurchase) {
      throw new InvalidPromoCodeError(
        params.promoCode,
        `Minimum purchase of $${promo.minPurchase.toFixed(2)} required`
      );
    }

    cart.promoCode = promo.code;
    this.recalculateCart(cart);
    cart.updatedAt = new Date();

    return cart;
  }

  async getCartSummary(cartId: string): Promise<Cart | null> {
    return this.getCart(cartId);
  }

  private recalculateCart(cart: Cart): void {
    cart.subtotal = cart.items.reduce((sum, item) => sum + item.totalPrice, 0);
    cart.itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

    // Apply promo discount
    cart.promoDiscount = 0;
    if (cart.promoCode) {
      const promo = getPromotionByCode(cart.promoCode);
      if (promo) {
        // Filter applicable items
        let applicableTotal = cart.subtotal;
        if (promo.applicableCategories && promo.applicableCategories.length > 0) {
          applicableTotal = cart.items
            .filter((item) => promo.applicableCategories!.includes(item.product.category))
            .reduce((sum, item) => sum + item.totalPrice, 0);
        }
        if (promo.applicableProducts && promo.applicableProducts.length > 0) {
          applicableTotal = cart.items
            .filter((item) => promo.applicableProducts!.includes(item.productId))
            .reduce((sum, item) => sum + item.totalPrice, 0);
        }

        if (promo.discountType === 'percentage') {
          cart.promoDiscount = applicableTotal * (promo.discountValue / 100);
        } else if (promo.discountType === 'fixed') {
          cart.promoDiscount = Math.min(promo.discountValue, applicableTotal);
        }

        if (promo.maxDiscount && cart.promoDiscount > promo.maxDiscount) {
          cart.promoDiscount = promo.maxDiscount;
        }
      }
    }

    cart.discount = cart.promoDiscount;
    cart.tax = (cart.subtotal - cart.discount) * 0.08; // 8% tax rate
    cart.total = cart.subtotal - cart.discount + cart.tax;

    // Round to 2 decimal places
    cart.subtotal = Math.round(cart.subtotal * 100) / 100;
    cart.discount = Math.round(cart.discount * 100) / 100;
    cart.tax = Math.round(cart.tax * 100) / 100;
    cart.total = Math.round(cart.total * 100) / 100;
  }

  // Checkout
  async createCheckoutHandoff(params: CheckoutHandoffParams): Promise<CheckoutHandoff> {
    const cart = cartStore.get(params.cartId);
    if (!cart) {
      throw new CartNotFoundError(params.cartId);
    }

    if (cart.items.length === 0) {
      throw new Error('Cannot checkout with empty cart');
    }

    // Generate secure token
    const handoffToken = this.generateSecureToken(cart.id);

    // Build handoff URL with secure parameters
    const handoffUrl = this.buildHandoffUrl(cart, handoffToken, params.returnUrl);

    const now = new Date();
    const handoff: CheckoutHandoff = {
      id: uuidv4(),
      cartId: cart.id,
      handoffToken,
      handoffUrl,
      status: 'pending',
      expiresAt: new Date(now.getTime() + 30 * 60 * 1000), // 30 minutes
      createdAt: now,
    };

    handoffStore.set(handoff.id, handoff);
    return handoff;
  }

  private generateSecureToken(cartId: string): string {
    const data = `${cartId}:${Date.now()}:${uuidv4()}`;
    return crypto
      .createHmac('sha256', this.checkoutSecret)
      .update(data)
      .digest('hex');
  }

  private buildHandoffUrl(cart: Cart, token: string, returnUrl?: string): string {
    const params = new URLSearchParams({
      token,
      cart_id: cart.id,
      items: cart.itemCount.toString(),
      total: cart.total.toFixed(2),
    });

    if (returnUrl) {
      params.set('return_url', returnUrl);
    }

    return `${this.checkoutBaseUrl}?${params.toString()}`;
  }

  // Policies
  async getPolicy(params: PolicyExplainParams): Promise<Policy | null> {
    return getPolicyByType(params.policyType) ?? null;
  }

  // Promotions
  async getActivePromotions(category?: string): Promise<Promotion[]> {
    const now = new Date();
    let promos = mockPromotions.filter(
      (p) => p.isActive && now >= p.startsAt && now <= p.endsAt
    );

    if (category) {
      promos = promos.filter(
        (p) => !p.applicableCategories || p.applicableCategories.includes(category)
      );
    }

    return promos;
  }

  // Telemetry
  async logTelemetry(event: TelemetryEvent): Promise<void> {
    telemetryStore.push({
      ...event,
    });

    // In production, this would write to the database
    // For now, just keep in memory (and optionally log)
    if (process.env['LOG_TELEMETRY'] === 'true') {
      console.log('Telemetry:', JSON.stringify(event));
    }
  }

  // Utility methods for testing
  clearCarts(): void {
    cartStore.clear();
  }

  clearHandoffs(): void {
    handoffStore.clear();
  }

  getTelemetryLogs(): TelemetryEvent[] {
    return [...telemetryStore];
  }

  clearTelemetry(): void {
    telemetryStore.length = 0;
  }
}

// Factory function
export function createMockAdapter(checkoutBaseUrl: string, checkoutSecret: string): MacysAdapter {
  return new MockMacysAdapter(checkoutBaseUrl, checkoutSecret);
}
