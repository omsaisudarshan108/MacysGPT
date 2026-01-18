// Core types for the Macy's connector adapter interface

export interface Product {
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
  variants: ProductVariant[];
  metadata?: Record<string, unknown>;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size?: string;
  color?: string;
  colorHex?: string;
  priceModifier: number;
  inventoryCount: number;
  isAvailable: boolean;
  imageUrl?: string;
}

export interface ProductSearchParams {
  query?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  inStock?: boolean;
  sortBy?: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
  page?: number;
  limit?: number;
}

export interface ProductSearchResult {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  facets: SearchFacets;
}

export interface SearchFacets {
  categories: FacetBucket[];
  brands: FacetBucket[];
  sizes: FacetBucket[];
  colors: FacetBucket[];
  priceRanges: PriceRangeBucket[];
}

export interface FacetBucket {
  value: string;
  count: number;
}

export interface PriceRangeBucket {
  min: number;
  max: number;
  count: number;
}

export interface ProductCompareResult {
  products: Product[];
  comparison: ComparisonMatrix;
}

export interface ComparisonMatrix {
  attributes: string[];
  values: Record<string, Record<string, string | number | boolean | null>>;
}

export interface Cart {
  id: string;
  sessionId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  promoCode?: string;
  promoDiscount?: number;
  itemCount: number;
  status: 'active' | 'abandoned' | 'converted';
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface CartCreateParams {
  sessionId: string;
}

export interface CartAddParams {
  cartId: string;
  productId: string;
  variantId?: string;
  quantity: number;
}

export interface CartRemoveParams {
  cartId: string;
  itemId: string;
}

export interface CartUpdateQtyParams {
  cartId: string;
  itemId: string;
  quantity: number;
}

export interface CartApplyPromoParams {
  cartId: string;
  promoCode: string;
}

export interface Promotion {
  id: string;
  code: string;
  name: string;
  description: string;
  discountType: 'percentage' | 'fixed' | 'bogo';
  discountValue: number;
  minPurchase: number;
  maxDiscount?: number;
  applicableCategories?: string[];
  applicableProducts?: string[];
  startsAt: Date;
  endsAt: Date;
  isActive: boolean;
}

export interface CheckoutHandoff {
  id: string;
  cartId: string;
  handoffToken: string;
  handoffUrl: string;
  status: 'pending' | 'accessed' | 'expired' | 'completed';
  expiresAt: Date;
  createdAt: Date;
}

export interface CheckoutHandoffParams {
  cartId: string;
  returnUrl?: string;
}

export interface Policy {
  id: string;
  policyType: string;
  title: string;
  summary: string;
  fullText: string;
  category?: string;
  effectiveDate: Date;
}

export interface PolicyExplainParams {
  policyType: 'return' | 'shipping' | 'price_match' | 'warranty' | 'privacy';
  category?: string;
  productId?: string;
}

export interface TelemetryEvent {
  sessionId?: string;
  eventType: string;
  toolName?: string;
  requestData?: Record<string, unknown>;
  responseData?: Record<string, unknown>;
  latencyMs?: number;
  status: 'success' | 'error';
  errorMessage?: string;
  userAgent?: string;
  ipAddressHash?: string;
}

// Adapter interface - all implementations must conform to this
export interface MacysAdapter {
  // Product operations
  searchProducts(params: ProductSearchParams): Promise<ProductSearchResult>;
  getProduct(productId: string): Promise<Product | null>;
  compareProducts(productIds: string[]): Promise<ProductCompareResult>;

  // Cart operations
  createCart(params: CartCreateParams): Promise<Cart>;
  getCart(cartId: string): Promise<Cart | null>;
  addToCart(params: CartAddParams): Promise<Cart>;
  removeFromCart(params: CartRemoveParams): Promise<Cart>;
  updateCartQuantity(params: CartUpdateQtyParams): Promise<Cart>;
  applyPromoCode(params: CartApplyPromoParams): Promise<Cart>;
  getCartSummary(cartId: string): Promise<Cart | null>;

  // Checkout
  createCheckoutHandoff(params: CheckoutHandoffParams): Promise<CheckoutHandoff>;

  // Policies
  getPolicy(params: PolicyExplainParams): Promise<Policy | null>;

  // Promotions
  getActivePromotions(category?: string): Promise<Promotion[]>;

  // Telemetry
  logTelemetry(event: TelemetryEvent): Promise<void>;
}

// Error types
export class AdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AdapterError';
  }
}

export class ProductNotFoundError extends AdapterError {
  constructor(productId: string) {
    super(`Product not found: ${productId}`, 'PRODUCT_NOT_FOUND', 404);
  }
}

export class CartNotFoundError extends AdapterError {
  constructor(cartId: string) {
    super(`Cart not found: ${cartId}`, 'CART_NOT_FOUND', 404);
  }
}

export class InsufficientInventoryError extends AdapterError {
  constructor(variantId: string, requested: number, available: number) {
    super(
      `Insufficient inventory for variant ${variantId}: requested ${requested}, available ${available}`,
      'INSUFFICIENT_INVENTORY',
      400,
      { variantId, requested, available }
    );
  }
}

export class InvalidPromoCodeError extends AdapterError {
  constructor(code: string, reason: string) {
    super(`Invalid promo code '${code}': ${reason}`, 'INVALID_PROMO_CODE', 400, { code, reason });
  }
}
