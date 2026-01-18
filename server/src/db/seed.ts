// Database seeder - populates initial data from mock catalog

import { getPool, closePool } from './connection.js';
import { mockProducts, mockPromotions, mockPolicies } from '../../../connectors/macys/mock-catalog.js';

async function seed(): Promise<void> {
  console.log('Seeding database...');

  const pool = getPool();

  try {
    // Clear existing data
    await pool.query('TRUNCATE products, product_variants, promotions, policies CASCADE');

    // Insert products
    for (const product of mockProducts) {
      await pool.query(
        `INSERT INTO products (id, sku, name, brand, category, subcategory, description, base_price, currency, image_url, rating, review_count, is_active, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          product.id,
          product.sku,
          product.name,
          product.brand,
          product.category,
          product.subcategory ?? null,
          product.description,
          product.basePrice,
          product.currency,
          product.imageUrl ?? null,
          product.rating ?? null,
          product.reviewCount,
          true,
          JSON.stringify(product.metadata ?? {}),
        ]
      );

      // Insert variants
      for (const variant of product.variants) {
        await pool.query(
          `INSERT INTO product_variants (id, product_id, sku, size, color, color_hex, price_modifier, inventory_count, is_available, image_url)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            variant.id,
            product.id,
            variant.sku,
            variant.size ?? null,
            variant.color ?? null,
            variant.colorHex ?? null,
            variant.priceModifier,
            variant.inventoryCount,
            variant.isAvailable,
            variant.imageUrl ?? null,
          ]
        );
      }
    }

    console.log(`Inserted ${mockProducts.length} products`);

    // Insert promotions
    for (const promo of mockPromotions) {
      await pool.query(
        `INSERT INTO promotions (id, code, name, description, discount_type, discount_value, min_purchase, max_discount, applicable_categories, applicable_products, starts_at, ends_at, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          promo.id,
          promo.code,
          promo.name,
          promo.description,
          promo.discountType,
          promo.discountValue,
          promo.minPurchase,
          promo.maxDiscount ?? null,
          promo.applicableCategories ?? null,
          promo.applicableProducts ?? null,
          promo.startsAt,
          promo.endsAt,
          promo.isActive,
        ]
      );
    }

    console.log(`Inserted ${mockPromotions.length} promotions`);

    // Insert policies
    for (const policy of mockPolicies) {
      await pool.query(
        `INSERT INTO policies (id, policy_type, title, summary, full_text, category, effective_date, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          policy.id,
          policy.policyType,
          policy.title,
          policy.summary,
          policy.fullText,
          policy.category ?? null,
          policy.effectiveDate,
          true,
        ]
      );
    }

    console.log(`Inserted ${mockPolicies.length} policies`);

    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  } finally {
    await closePool();
  }
}

// Run if executed directly
seed().catch((error) => {
  console.error('Seed error:', error);
  process.exit(1);
});

export { seed };
