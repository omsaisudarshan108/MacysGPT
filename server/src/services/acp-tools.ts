// ACP (Agentic Commerce Protocol) Tool Implementations
// These are the core tools that the GPT agent calls to interact with the commerce platform

import type { MacysAdapter } from '../../../connectors/macys/types.js';
import type {
  ProductSearchParams,
  PolicyExplainParams,
  TelemetryEvent,
} from '../../../connectors/macys/types.js';

// Tool response types
export interface ToolResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ACP Tools class encapsulating all tool implementations
export class ACPTools {
  private adapter: MacysAdapter;

  constructor(adapter: MacysAdapter) {
    this.adapter = adapter;
  }

  // ============================================
  // PRODUCT TOOLS
  // ============================================

  /**
   * product.search - Search for products with filters
   */
  async productSearch(params: ProductSearchParams): Promise<ToolResponse<{
    products: Array<{
      id: string;
      name: string;
      brand: string;
      price: number;
      currency: string;
      rating?: number;
      reviewCount: number;
      imageUrl?: string;
      availableColors: string[];
      availableSizes: string[];
      inStock: boolean;
    }>;
    total: number;
    page: number;
    hasMore: boolean;
    filters: {
      categories: string[];
      brands: string[];
      priceRange: { min: number; max: number };
    };
  }>> {
    try {
      const result = await this.adapter.searchProducts(params);

      return {
        success: true,
        data: {
          products: result.products.map((p) => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            price: p.basePrice,
            currency: p.currency,
            rating: p.rating,
            reviewCount: p.reviewCount,
            imageUrl: p.imageUrl,
            availableColors: [...new Set(p.variants.map((v) => v.color).filter((c): c is string => !!c))],
            availableSizes: [...new Set(p.variants.map((v) => v.size).filter((s): s is string => !!s))],
            inStock: p.variants.some((v) => v.isAvailable && v.inventoryCount > 0),
          })),
          total: result.total,
          page: result.page,
          hasMore: result.hasMore,
          filters: {
            categories: result.facets.categories.map((f) => f.value),
            brands: result.facets.brands.map((f) => f.value),
            priceRange: {
              min: Math.min(...result.products.map((p) => p.basePrice), 0),
              max: Math.max(...result.products.map((p) => p.basePrice), 0),
            },
          },
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * product.get - Get detailed product information
   */
  async productGet(productId: string): Promise<ToolResponse<{
    id: string;
    sku: string;
    name: string;
    brand: string;
    category: string;
    subcategory?: string;
    description: string;
    basePrice: number;
    currency: string;
    imageUrl?: string;
    rating?: number;
    reviewCount: number;
    variants: Array<{
      id: string;
      sku: string;
      size?: string;
      color?: string;
      price: number;
      inStock: boolean;
      inventoryCount: number;
    }>;
  }>> {
    try {
      const product = await this.adapter.getProduct(productId);

      if (!product) {
        return {
          success: false,
          error: {
            code: 'PRODUCT_NOT_FOUND',
            message: `Product with ID '${productId}' not found`,
          },
        };
      }

      return {
        success: true,
        data: {
          id: product.id,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          category: product.category,
          subcategory: product.subcategory,
          description: product.description,
          basePrice: product.basePrice,
          currency: product.currency,
          imageUrl: product.imageUrl,
          rating: product.rating,
          reviewCount: product.reviewCount,
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            size: v.size,
            color: v.color,
            price: product.basePrice + v.priceModifier,
            inStock: v.isAvailable && v.inventoryCount > 0,
            inventoryCount: v.inventoryCount,
          })),
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * product.compare - Compare multiple products side by side
   */
  async productCompare(productIds: string[]): Promise<ToolResponse<{
    products: Array<{
      id: string;
      name: string;
      brand: string;
      price: number;
      rating?: number;
    }>;
    comparison: Record<string, Record<string, string | number | boolean | null>>;
  }>> {
    try {
      if (productIds.length < 2) {
        return {
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'At least 2 products are required for comparison',
          },
        };
      }

      if (productIds.length > 5) {
        return {
          success: false,
          error: {
            code: 'INVALID_REQUEST',
            message: 'Maximum 5 products can be compared at once',
          },
        };
      }

      const result = await this.adapter.compareProducts(productIds);

      return {
        success: true,
        data: {
          products: result.products.map((p) => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            price: p.basePrice,
            rating: p.rating,
          })),
          comparison: result.comparison.values,
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============================================
  // CART TOOLS
  // ============================================

  /**
   * cart.create - Create a new shopping cart
   */
  async cartCreate(sessionId: string): Promise<ToolResponse<{
    cartId: string;
    sessionId: string;
    createdAt: string;
    expiresAt: string;
  }>> {
    try {
      const cart = await this.adapter.createCart({ sessionId });

      return {
        success: true,
        data: {
          cartId: cart.id,
          sessionId: cart.sessionId,
          createdAt: cart.createdAt.toISOString(),
          expiresAt: cart.expiresAt.toISOString(),
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * cart.add - Add item to cart
   */
  async cartAdd(params: {
    cartId: string;
    productId: string;
    variantId?: string;
    quantity: number;
  }): Promise<ToolResponse<{
    cartId: string;
    itemAdded: {
      productName: string;
      variant?: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    };
    cartSummary: {
      itemCount: number;
      subtotal: number;
      total: number;
    };
  }>> {
    try {
      const cart = await this.adapter.addToCart({
        cartId: params.cartId,
        productId: params.productId,
        variantId: params.variantId,
        quantity: params.quantity,
      });

      const addedItem = cart.items.find(
        (item) =>
          item.productId === params.productId &&
          item.variantId === params.variantId
      );

      if (!addedItem) {
        return {
          success: false,
          error: {
            code: 'ITEM_NOT_FOUND',
            message: 'Item was not added to cart',
          },
        };
      }

      const variantDesc = addedItem.variant
        ? `${addedItem.variant.color ?? ''} ${addedItem.variant.size ?? ''}`.trim()
        : undefined;

      return {
        success: true,
        data: {
          cartId: cart.id,
          itemAdded: {
            productName: addedItem.product.name,
            variant: variantDesc,
            quantity: addedItem.quantity,
            unitPrice: addedItem.unitPrice,
            totalPrice: addedItem.totalPrice,
          },
          cartSummary: {
            itemCount: cart.itemCount,
            subtotal: cart.subtotal,
            total: cart.total,
          },
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * cart.remove - Remove item from cart
   */
  async cartRemove(params: {
    cartId: string;
    itemId: string;
  }): Promise<ToolResponse<{
    cartId: string;
    itemRemoved: boolean;
    cartSummary: {
      itemCount: number;
      subtotal: number;
      total: number;
    };
  }>> {
    try {
      const cart = await this.adapter.removeFromCart(params);

      return {
        success: true,
        data: {
          cartId: cart.id,
          itemRemoved: true,
          cartSummary: {
            itemCount: cart.itemCount,
            subtotal: cart.subtotal,
            total: cart.total,
          },
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * cart.updateQty - Update item quantity in cart
   */
  async cartUpdateQty(params: {
    cartId: string;
    itemId: string;
    quantity: number;
  }): Promise<ToolResponse<{
    cartId: string;
    itemUpdated: {
      itemId: string;
      newQuantity: number;
      totalPrice: number;
    };
    cartSummary: {
      itemCount: number;
      subtotal: number;
      total: number;
    };
  }>> {
    try {
      const cart = await this.adapter.updateCartQuantity(params);

      const updatedItem = cart.items.find((item) => item.id === params.itemId);

      return {
        success: true,
        data: {
          cartId: cart.id,
          itemUpdated: {
            itemId: params.itemId,
            newQuantity: updatedItem?.quantity ?? 0,
            totalPrice: updatedItem?.totalPrice ?? 0,
          },
          cartSummary: {
            itemCount: cart.itemCount,
            subtotal: cart.subtotal,
            total: cart.total,
          },
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * cart.summary - Get full cart summary
   */
  async cartSummary(cartId: string): Promise<ToolResponse<{
    cartId: string;
    status: string;
    items: Array<{
      itemId: string;
      productId: string;
      productName: string;
      brand: string;
      variant?: string;
      quantity: number;
      unitPrice: number;
      totalPrice: number;
    }>;
    subtotal: number;
    discount: number;
    promoCode?: string;
    promoDiscount?: number;
    tax: number;
    total: number;
    itemCount: number;
  }>> {
    try {
      const cart = await this.adapter.getCartSummary(cartId);

      if (!cart) {
        return {
          success: false,
          error: {
            code: 'CART_NOT_FOUND',
            message: `Cart with ID '${cartId}' not found`,
          },
        };
      }

      return {
        success: true,
        data: {
          cartId: cart.id,
          status: cart.status,
          items: cart.items.map((item) => ({
            itemId: item.id,
            productId: item.productId,
            productName: item.product.name,
            brand: item.product.brand,
            variant: item.variant
              ? `${item.variant.color ?? ''} ${item.variant.size ?? ''}`.trim()
              : undefined,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
          })),
          subtotal: cart.subtotal,
          discount: cart.discount,
          promoCode: cart.promoCode,
          promoDiscount: cart.promoDiscount,
          tax: cart.tax,
          total: cart.total,
          itemCount: cart.itemCount,
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  /**
   * cart.applyPromo - Apply promo code to cart
   */
  async cartApplyPromo(params: {
    cartId: string;
    promoCode: string;
  }): Promise<ToolResponse<{
    cartId: string;
    promoApplied: {
      code: string;
      discount: number;
      description: string;
    };
    cartSummary: {
      subtotal: number;
      discount: number;
      tax: number;
      total: number;
    };
  }>> {
    try {
      const cart = await this.adapter.applyPromoCode(params);
      const promotions = await this.adapter.getActivePromotions();
      const appliedPromo = promotions.find((p) => p.code === params.promoCode.toUpperCase());

      return {
        success: true,
        data: {
          cartId: cart.id,
          promoApplied: {
            code: cart.promoCode ?? params.promoCode,
            discount: cart.promoDiscount ?? 0,
            description: appliedPromo?.description ?? 'Discount applied',
          },
          cartSummary: {
            subtotal: cart.subtotal,
            discount: cart.discount,
            tax: cart.tax,
            total: cart.total,
          },
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============================================
  // CHECKOUT TOOLS
  // ============================================

  /**
   * checkout.handoff - Generate secure checkout URL
   */
  async checkoutHandoff(params: {
    cartId: string;
    returnUrl?: string;
  }): Promise<ToolResponse<{
    handoffId: string;
    checkoutUrl: string;
    expiresAt: string;
    cartSummary: {
      itemCount: number;
      total: number;
    };
    instructions: string;
  }>> {
    try {
      // Get cart first to include summary
      const cart = await this.adapter.getCartSummary(params.cartId);
      if (!cart) {
        return {
          success: false,
          error: {
            code: 'CART_NOT_FOUND',
            message: `Cart with ID '${params.cartId}' not found`,
          },
        };
      }

      const handoff = await this.adapter.createCheckoutHandoff(params);

      return {
        success: true,
        data: {
          handoffId: handoff.id,
          checkoutUrl: handoff.handoffUrl,
          expiresAt: handoff.expiresAt.toISOString(),
          cartSummary: {
            itemCount: cart.itemCount,
            total: cart.total,
          },
          instructions:
            'Click the checkout URL to complete your purchase securely on macys.com. ' +
            'This link expires in 30 minutes. Your cart items and any applied discounts ' +
            'will be preserved.',
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============================================
  // POLICY TOOLS
  // ============================================

  /**
   * policy.explain - Get policy information
   */
  async policyExplain(params: PolicyExplainParams): Promise<ToolResponse<{
    policyType: string;
    title: string;
    summary: string;
    details: string;
    effectiveDate: string;
  }>> {
    try {
      const policy = await this.adapter.getPolicy(params);

      if (!policy) {
        return {
          success: false,
          error: {
            code: 'POLICY_NOT_FOUND',
            message: `Policy of type '${params.policyType}' not found`,
          },
        };
      }

      return {
        success: true,
        data: {
          policyType: policy.policyType,
          title: policy.title,
          summary: policy.summary,
          details: policy.fullText,
          effectiveDate: policy.effectiveDate.toISOString().split('T')[0] ?? '',
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============================================
  // PROMOTION TOOLS
  // ============================================

  /**
   * promotions.list - Get active promotions
   */
  async promotionsList(category?: string): Promise<ToolResponse<{
    promotions: Array<{
      code: string;
      name: string;
      description: string;
      discountType: string;
      discountValue: number;
      minPurchase: number;
      validUntil: string;
    }>;
  }>> {
    try {
      const promotions = await this.adapter.getActivePromotions(category);

      return {
        success: true,
        data: {
          promotions: promotions.map((p) => ({
            code: p.code,
            name: p.name,
            description: p.description,
            discountType: p.discountType,
            discountValue: p.discountValue,
            minPurchase: p.minPurchase,
            validUntil: p.endsAt.toISOString().split('T')[0] ?? '',
          })),
        },
      };
    } catch (error) {
      return this.handleError(error);
    }
  }

  // ============================================
  // TELEMETRY TOOLS
  // ============================================

  /**
   * telemetry.log - Log an event for analytics
   */
  async telemetryLog(event: Omit<TelemetryEvent, 'status'>): Promise<ToolResponse<{
    logged: boolean;
  }>> {
    try {
      await this.adapter.logTelemetry({
        ...event,
        status: 'success',
      });

      return {
        success: true,
        data: {
          logged: true,
        },
      };
    } catch (error) {
      // Don't fail on telemetry errors, just log them
      console.error('Telemetry logging failed:', error);
      return {
        success: true,
        data: {
          logged: false,
        },
      };
    }
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private handleError(error: unknown): ToolResponse<never> {
    if (error instanceof Error) {
      const adapterError = error as Error & { code?: string; statusCode?: number; details?: Record<string, unknown> };

      return {
        success: false,
        error: {
          code: adapterError.code ?? 'INTERNAL_ERROR',
          message: adapterError.message,
          details: adapterError.details,
        },
      };
    }

    return {
      success: false,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'An unexpected error occurred',
      },
    };
  }
}

// Factory function
export function createACPTools(adapter: MacysAdapter): ACPTools {
  return new ACPTools(adapter);
}
