// Mock catalog with 20 products including variants, promos, and inventory

import type { Product, Promotion, Policy } from './types.js';

export const mockProducts: Product[] = [
  // Women's Clothing
  {
    id: 'prod-001',
    sku: 'MCY-WD-001',
    name: 'Calvin Klein Sleeveless Sheath Dress',
    brand: 'Calvin Klein',
    category: 'Womens',
    subcategory: 'Dresses',
    description: 'Elegant sleeveless sheath dress perfect for office or evening events. Features a classic silhouette with back zipper closure.',
    basePrice: 134.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/ck-sheath-dress.jpg',
    rating: 4.5,
    reviewCount: 287,
    variants: [
      { id: 'var-001-1', sku: 'MCY-WD-001-BLK-4', size: '4', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-001-2', sku: 'MCY-WD-001-BLK-6', size: '6', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 22, isAvailable: true },
      { id: 'var-001-3', sku: 'MCY-WD-001-BLK-8', size: '8', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 18, isAvailable: true },
      { id: 'var-001-4', sku: 'MCY-WD-001-NAV-4', size: '4', color: 'Navy', colorHex: '#000080', priceModifier: 0, inventoryCount: 8, isAvailable: true },
      { id: 'var-001-5', sku: 'MCY-WD-001-NAV-6', size: '6', color: 'Navy', colorHex: '#000080', priceModifier: 0, inventoryCount: 12, isAvailable: true },
      { id: 'var-001-6', sku: 'MCY-WD-001-RED-8', size: '8', color: 'Red', colorHex: '#FF0000', priceModifier: 10, inventoryCount: 5, isAvailable: true },
    ],
  },
  {
    id: 'prod-002',
    sku: 'MCY-WS-002',
    name: 'Michael Kors Logo Print Blouse',
    brand: 'Michael Kors',
    category: 'Womens',
    subcategory: 'Tops',
    description: 'Sophisticated logo print blouse with button front and long sleeves. Perfect for professional settings.',
    basePrice: 98.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/mk-blouse.jpg',
    rating: 4.2,
    reviewCount: 156,
    variants: [
      { id: 'var-002-1', sku: 'MCY-WS-002-WHT-S', size: 'S', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 30, isAvailable: true },
      { id: 'var-002-2', sku: 'MCY-WS-002-WHT-M', size: 'M', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 25, isAvailable: true },
      { id: 'var-002-3', sku: 'MCY-WS-002-WHT-L', size: 'L', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 20, isAvailable: true },
      { id: 'var-002-4', sku: 'MCY-WS-002-BLU-M', size: 'M', color: 'Blue', colorHex: '#0000FF', priceModifier: 0, inventoryCount: 0, isAvailable: false },
    ],
  },
  {
    id: 'prod-003',
    sku: 'MCY-WJ-003',
    name: 'Levis 501 Original Fit Jeans',
    brand: 'Levis',
    category: 'Womens',
    subcategory: 'Jeans',
    description: 'The iconic 501 Original Fit jeans for women. Straight leg, button fly, and that classic Levis fit.',
    basePrice: 79.50,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/levis-501-women.jpg',
    rating: 4.7,
    reviewCount: 892,
    variants: [
      { id: 'var-003-1', sku: 'MCY-WJ-003-IND-26', size: '26', color: 'Indigo', colorHex: '#4B0082', priceModifier: 0, inventoryCount: 40, isAvailable: true },
      { id: 'var-003-2', sku: 'MCY-WJ-003-IND-28', size: '28', color: 'Indigo', colorHex: '#4B0082', priceModifier: 0, inventoryCount: 35, isAvailable: true },
      { id: 'var-003-3', sku: 'MCY-WJ-003-IND-30', size: '30', color: 'Indigo', colorHex: '#4B0082', priceModifier: 0, inventoryCount: 28, isAvailable: true },
      { id: 'var-003-4', sku: 'MCY-WJ-003-LBL-28', size: '28', color: 'Light Blue', colorHex: '#ADD8E6', priceModifier: 0, inventoryCount: 15, isAvailable: true },
    ],
  },
  // Men's Clothing
  {
    id: 'prod-004',
    sku: 'MCY-MS-004',
    name: 'Ralph Lauren Slim Fit Oxford Shirt',
    brand: 'Ralph Lauren',
    category: 'Mens',
    subcategory: 'Shirts',
    description: 'Classic slim fit oxford shirt with signature pony logo. Perfect for business casual or dressed up occasions.',
    basePrice: 89.50,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/rl-oxford.jpg',
    rating: 4.6,
    reviewCount: 543,
    variants: [
      { id: 'var-004-1', sku: 'MCY-MS-004-WHT-S', size: 'S', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 50, isAvailable: true },
      { id: 'var-004-2', sku: 'MCY-MS-004-WHT-M', size: 'M', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 45, isAvailable: true },
      { id: 'var-004-3', sku: 'MCY-MS-004-WHT-L', size: 'L', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 38, isAvailable: true },
      { id: 'var-004-4', sku: 'MCY-MS-004-BLU-M', size: 'M', color: 'Light Blue', colorHex: '#ADD8E6', priceModifier: 0, inventoryCount: 32, isAvailable: true },
      { id: 'var-004-5', sku: 'MCY-MS-004-PNK-L', size: 'L', color: 'Pink', colorHex: '#FFC0CB', priceModifier: 0, inventoryCount: 20, isAvailable: true },
    ],
  },
  {
    id: 'prod-005',
    sku: 'MCY-MJ-005',
    name: 'Tommy Hilfiger Essential Chino Pants',
    brand: 'Tommy Hilfiger',
    category: 'Mens',
    subcategory: 'Pants',
    description: 'Comfortable stretch chino pants with a classic fit. Versatile for work or weekend wear.',
    basePrice: 69.50,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/th-chinos.jpg',
    rating: 4.3,
    reviewCount: 321,
    variants: [
      { id: 'var-005-1', sku: 'MCY-MJ-005-KHK-30', size: '30x30', color: 'Khaki', colorHex: '#C3B091', priceModifier: 0, inventoryCount: 25, isAvailable: true },
      { id: 'var-005-2', sku: 'MCY-MJ-005-KHK-32', size: '32x32', color: 'Khaki', colorHex: '#C3B091', priceModifier: 0, inventoryCount: 30, isAvailable: true },
      { id: 'var-005-3', sku: 'MCY-MJ-005-NAV-32', size: '32x32', color: 'Navy', colorHex: '#000080', priceModifier: 0, inventoryCount: 22, isAvailable: true },
      { id: 'var-005-4', sku: 'MCY-MJ-005-GRY-34', size: '34x32', color: 'Gray', colorHex: '#808080', priceModifier: 0, inventoryCount: 18, isAvailable: true },
    ],
  },
  {
    id: 'prod-006',
    sku: 'MCY-MO-006',
    name: 'Cole Haan GrandPro Tennis Sneaker',
    brand: 'Cole Haan',
    category: 'Mens',
    subcategory: 'Shoes',
    description: 'Lightweight tennis sneaker with Grand.OS technology for all-day comfort. Premium leather upper.',
    basePrice: 150.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/ch-tennis.jpg',
    rating: 4.8,
    reviewCount: 678,
    variants: [
      { id: 'var-006-1', sku: 'MCY-MO-006-WHT-9', size: '9', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 12, isAvailable: true },
      { id: 'var-006-2', sku: 'MCY-MO-006-WHT-10', size: '10', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-006-3', sku: 'MCY-MO-006-WHT-11', size: '11', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 10, isAvailable: true },
      { id: 'var-006-4', sku: 'MCY-MO-006-BLK-10', size: '10', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 8, isAvailable: true },
    ],
  },
  // Handbags & Accessories
  {
    id: 'prod-007',
    sku: 'MCY-HB-007',
    name: 'Coach Willow Tote Bag',
    brand: 'Coach',
    category: 'Handbags',
    subcategory: 'Totes',
    description: 'Spacious tote bag in polished pebble leather with interior zip pocket and signature Coach hardware.',
    basePrice: 395.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/coach-willow.jpg',
    rating: 4.6,
    reviewCount: 234,
    variants: [
      { id: 'var-007-1', sku: 'MCY-HB-007-BLK', size: 'One Size', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 20, isAvailable: true },
      { id: 'var-007-2', sku: 'MCY-HB-007-TAN', size: 'One Size', color: 'Tan', colorHex: '#D2B48C', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-007-3', sku: 'MCY-HB-007-RED', size: 'One Size', color: 'Cherry Red', colorHex: '#DE3163', priceModifier: 25, inventoryCount: 8, isAvailable: true },
    ],
  },
  {
    id: 'prod-008',
    sku: 'MCY-HB-008',
    name: 'Kate Spade Spencer Crossbody',
    brand: 'Kate Spade',
    category: 'Handbags',
    subcategory: 'Crossbody',
    description: 'Compact crossbody bag in saffiano leather with adjustable strap. Perfect for on-the-go.',
    basePrice: 248.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/ks-spencer.jpg',
    rating: 4.4,
    reviewCount: 189,
    variants: [
      { id: 'var-008-1', sku: 'MCY-HB-008-BLK', size: 'One Size', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 25, isAvailable: true },
      { id: 'var-008-2', sku: 'MCY-HB-008-BLS', size: 'One Size', color: 'Blush', colorHex: '#DE5D83', priceModifier: 0, inventoryCount: 18, isAvailable: true },
      { id: 'var-008-3', sku: 'MCY-HB-008-NAV', size: 'One Size', color: 'Navy', colorHex: '#000080', priceModifier: 0, inventoryCount: 12, isAvailable: true },
    ],
  },
  // Jewelry & Watches
  {
    id: 'prod-009',
    sku: 'MCY-JW-009',
    name: 'Michael Kors Runway Watch',
    brand: 'Michael Kors',
    category: 'Jewelry',
    subcategory: 'Watches',
    description: 'Iconic runway watch with stainless steel bracelet and crystal-set bezel. Water resistant to 50m.',
    basePrice: 275.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/mk-runway.jpg',
    rating: 4.5,
    reviewCount: 412,
    variants: [
      { id: 'var-009-1', sku: 'MCY-JW-009-GLD', size: 'One Size', color: 'Gold', colorHex: '#FFD700', priceModifier: 0, inventoryCount: 10, isAvailable: true },
      { id: 'var-009-2', sku: 'MCY-JW-009-SLV', size: 'One Size', color: 'Silver', colorHex: '#C0C0C0', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-009-3', sku: 'MCY-JW-009-RSG', size: 'One Size', color: 'Rose Gold', colorHex: '#B76E79', priceModifier: 25, inventoryCount: 8, isAvailable: true },
    ],
  },
  {
    id: 'prod-010',
    sku: 'MCY-JW-010',
    name: 'Swarovski Angelic Pendant Necklace',
    brand: 'Swarovski',
    category: 'Jewelry',
    subcategory: 'Necklaces',
    description: 'Elegant pendant necklace featuring a round crystal surrounded by smaller stones. Rhodium plated.',
    basePrice: 89.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/swarovski-angelic.jpg',
    rating: 4.7,
    reviewCount: 567,
    variants: [
      { id: 'var-010-1', sku: 'MCY-JW-010-CLR', size: 'One Size', color: 'Clear Crystal', colorHex: '#E0FFFF', priceModifier: 0, inventoryCount: 40, isAvailable: true },
      { id: 'var-010-2', sku: 'MCY-JW-010-BLU', size: 'One Size', color: 'Blue Crystal', colorHex: '#0000CD', priceModifier: 10, inventoryCount: 25, isAvailable: true },
      { id: 'var-010-3', sku: 'MCY-JW-010-PNK', size: 'One Size', color: 'Pink Crystal', colorHex: '#FF69B4', priceModifier: 10, inventoryCount: 20, isAvailable: true },
    ],
  },
  // Beauty
  {
    id: 'prod-011',
    sku: 'MCY-BT-011',
    name: 'Estee Lauder Advanced Night Repair Serum',
    brand: 'Estee Lauder',
    category: 'Beauty',
    subcategory: 'Skincare',
    description: 'Powerful night serum that reduces visible aging. Repairs, hydrates, and renews skin overnight.',
    basePrice: 82.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/el-anr.jpg',
    rating: 4.8,
    reviewCount: 1234,
    variants: [
      { id: 'var-011-1', sku: 'MCY-BT-011-1OZ', size: '1 oz', color: 'Standard', colorHex: undefined, priceModifier: 0, inventoryCount: 60, isAvailable: true },
      { id: 'var-011-2', sku: 'MCY-BT-011-1.7OZ', size: '1.7 oz', color: 'Standard', colorHex: undefined, priceModifier: 47, inventoryCount: 35, isAvailable: true },
      { id: 'var-011-3', sku: 'MCY-BT-011-3.4OZ', size: '3.4 oz', color: 'Standard', colorHex: undefined, priceModifier: 113, inventoryCount: 15, isAvailable: true },
    ],
  },
  {
    id: 'prod-012',
    sku: 'MCY-BT-012',
    name: 'MAC Retro Matte Lipstick',
    brand: 'MAC',
    category: 'Beauty',
    subcategory: 'Makeup',
    description: 'Intensely pigmented matte lipstick with long-wearing formula. Iconic MAC quality.',
    basePrice: 23.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/mac-lipstick.jpg',
    rating: 4.6,
    reviewCount: 892,
    variants: [
      { id: 'var-012-1', sku: 'MCY-BT-012-RBW', size: 'One Size', color: 'Ruby Woo', colorHex: '#9B111E', priceModifier: 0, inventoryCount: 100, isAvailable: true },
      { id: 'var-012-2', sku: 'MCY-BT-012-VLV', size: 'One Size', color: 'Velvet Teddy', colorHex: '#A0522D', priceModifier: 0, inventoryCount: 85, isAvailable: true },
      { id: 'var-012-3', sku: 'MCY-BT-012-DGR', size: 'One Size', color: 'Diva', colorHex: '#4A0404', priceModifier: 0, inventoryCount: 70, isAvailable: true },
    ],
  },
  {
    id: 'prod-013',
    sku: 'MCY-BT-013',
    name: 'Clinique Dramatically Different Moisturizing Lotion',
    brand: 'Clinique',
    category: 'Beauty',
    subcategory: 'Skincare',
    description: 'Legendary moisturizer that softens, smooths, and improves skin. Dermatologist developed.',
    basePrice: 32.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/clinique-ddml.jpg',
    rating: 4.7,
    reviewCount: 2341,
    variants: [
      { id: 'var-013-1', sku: 'MCY-BT-013-4.2OZ', size: '4.2 oz', color: 'Standard', colorHex: undefined, priceModifier: 0, inventoryCount: 80, isAvailable: true },
      { id: 'var-013-2', sku: 'MCY-BT-013-6.7OZ', size: '6.7 oz', color: 'Standard', colorHex: undefined, priceModifier: 17, inventoryCount: 45, isAvailable: true },
    ],
  },
  // Home
  {
    id: 'prod-014',
    sku: 'MCY-HM-014',
    name: 'Hotel Collection 800 Thread Count Sheet Set',
    brand: 'Hotel Collection',
    category: 'Home',
    subcategory: 'Bedding',
    description: 'Luxurious 800 thread count Egyptian cotton sheet set. Includes flat sheet, fitted sheet, and pillowcases.',
    basePrice: 285.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/hc-sheets.jpg',
    rating: 4.4,
    reviewCount: 456,
    variants: [
      { id: 'var-014-1', sku: 'MCY-HM-014-WHT-Q', size: 'Queen', color: 'White', colorHex: '#FFFFFF', priceModifier: 0, inventoryCount: 20, isAvailable: true },
      { id: 'var-014-2', sku: 'MCY-HM-014-WHT-K', size: 'King', color: 'White', colorHex: '#FFFFFF', priceModifier: 50, inventoryCount: 15, isAvailable: true },
      { id: 'var-014-3', sku: 'MCY-HM-014-GRY-Q', size: 'Queen', color: 'Gray', colorHex: '#808080', priceModifier: 0, inventoryCount: 12, isAvailable: true },
      { id: 'var-014-4', sku: 'MCY-HM-014-BLU-K', size: 'King', color: 'Blue', colorHex: '#4169E1', priceModifier: 50, inventoryCount: 8, isAvailable: true },
    ],
  },
  {
    id: 'prod-015',
    sku: 'MCY-HM-015',
    name: 'KitchenAid Artisan Stand Mixer',
    brand: 'KitchenAid',
    category: 'Home',
    subcategory: 'Kitchen',
    description: '5-quart tilt-head stand mixer with 10 speeds. Includes flat beater, dough hook, and wire whip.',
    basePrice: 449.99,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/ka-mixer.jpg',
    rating: 4.9,
    reviewCount: 3421,
    variants: [
      { id: 'var-015-1', sku: 'MCY-HM-015-RED', size: '5 Qt', color: 'Empire Red', colorHex: '#8B0000', priceModifier: 0, inventoryCount: 10, isAvailable: true },
      { id: 'var-015-2', sku: 'MCY-HM-015-BLK', size: '5 Qt', color: 'Onyx Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 12, isAvailable: true },
      { id: 'var-015-3', sku: 'MCY-HM-015-SLV', size: '5 Qt', color: 'Silver', colorHex: '#C0C0C0', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-015-4', sku: 'MCY-HM-015-BLU', size: '5 Qt', color: 'Ice Blue', colorHex: '#ADD8E6', priceModifier: 50, inventoryCount: 5, isAvailable: true },
    ],
  },
  // Kids
  {
    id: 'prod-016',
    sku: 'MCY-KD-016',
    name: 'Nike Kids Air Max 270',
    brand: 'Nike',
    category: 'Kids',
    subcategory: 'Shoes',
    description: 'Lightweight Air Max 270 sneakers for kids with visible Air unit for cushioned comfort.',
    basePrice: 120.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/nike-kids-am270.jpg',
    rating: 4.6,
    reviewCount: 234,
    variants: [
      { id: 'var-016-1', sku: 'MCY-KD-016-BLK-4Y', size: '4Y', color: 'Black/White', colorHex: '#000000', priceModifier: 0, inventoryCount: 20, isAvailable: true },
      { id: 'var-016-2', sku: 'MCY-KD-016-BLK-5Y', size: '5Y', color: 'Black/White', colorHex: '#000000', priceModifier: 0, inventoryCount: 18, isAvailable: true },
      { id: 'var-016-3', sku: 'MCY-KD-016-PNK-4Y', size: '4Y', color: 'Pink/White', colorHex: '#FF69B4', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-016-4', sku: 'MCY-KD-016-BLU-5Y', size: '5Y', color: 'Blue/White', colorHex: '#1E90FF', priceModifier: 0, inventoryCount: 12, isAvailable: true },
    ],
  },
  {
    id: 'prod-017',
    sku: 'MCY-KD-017',
    name: 'Carter\'s 4-Piece Pajama Set',
    brand: 'Carter\'s',
    category: 'Kids',
    subcategory: 'Sleepwear',
    description: '4-piece cotton pajama set with two tops and two bottoms. Fun prints for bedtime.',
    basePrice: 34.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/carters-pjs.jpg',
    rating: 4.5,
    reviewCount: 567,
    variants: [
      { id: 'var-017-1', sku: 'MCY-KD-017-DNO-4', size: '4', color: 'Dinosaur Print', colorHex: '#228B22', priceModifier: 0, inventoryCount: 40, isAvailable: true },
      { id: 'var-017-2', sku: 'MCY-KD-017-DNO-5', size: '5', color: 'Dinosaur Print', colorHex: '#228B22', priceModifier: 0, inventoryCount: 35, isAvailable: true },
      { id: 'var-017-3', sku: 'MCY-KD-017-UNI-4', size: '4', color: 'Unicorn Print', colorHex: '#DDA0DD', priceModifier: 0, inventoryCount: 45, isAvailable: true },
      { id: 'var-017-4', sku: 'MCY-KD-017-UNI-6', size: '6', color: 'Unicorn Print', colorHex: '#DDA0DD', priceModifier: 0, inventoryCount: 30, isAvailable: true },
    ],
  },
  // Fragrance
  {
    id: 'prod-018',
    sku: 'MCY-FR-018',
    name: 'Chanel No. 5 Eau de Parfum',
    brand: 'Chanel',
    category: 'Beauty',
    subcategory: 'Fragrance',
    description: 'The legendary fragrance. A bouquet of aldehydes and florals with a powdery finish.',
    basePrice: 142.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/chanel-no5.jpg',
    rating: 4.8,
    reviewCount: 1876,
    variants: [
      { id: 'var-018-1', sku: 'MCY-FR-018-1.7OZ', size: '1.7 oz', color: 'Standard', colorHex: undefined, priceModifier: 0, inventoryCount: 25, isAvailable: true },
      { id: 'var-018-2', sku: 'MCY-FR-018-3.4OZ', size: '3.4 oz', color: 'Standard', colorHex: undefined, priceModifier: 74, inventoryCount: 20, isAvailable: true },
    ],
  },
  {
    id: 'prod-019',
    sku: 'MCY-FR-019',
    name: 'Dior Sauvage Eau de Toilette',
    brand: 'Dior',
    category: 'Beauty',
    subcategory: 'Fragrance',
    description: 'Fresh and raw masculinity. Bergamot meets ambroxan for a powerful, noble scent.',
    basePrice: 110.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/dior-sauvage.jpg',
    rating: 4.7,
    reviewCount: 2134,
    variants: [
      { id: 'var-019-1', sku: 'MCY-FR-019-2OZ', size: '2 oz', color: 'Standard', colorHex: undefined, priceModifier: 0, inventoryCount: 30, isAvailable: true },
      { id: 'var-019-2', sku: 'MCY-FR-019-3.4OZ', size: '3.4 oz', color: 'Standard', colorHex: undefined, priceModifier: 45, inventoryCount: 25, isAvailable: true },
      { id: 'var-019-3', sku: 'MCY-FR-019-6.8OZ', size: '6.8 oz', color: 'Standard', colorHex: undefined, priceModifier: 90, inventoryCount: 10, isAvailable: true },
    ],
  },
  // Outerwear
  {
    id: 'prod-020',
    sku: 'MCY-OW-020',
    name: 'The North Face Thermoball Eco Jacket',
    brand: 'The North Face',
    category: 'Mens',
    subcategory: 'Outerwear',
    description: 'Lightweight insulated jacket with recycled Thermoball Eco insulation. Packable and water-resistant.',
    basePrice: 230.00,
    currency: 'USD',
    imageUrl: 'https://images.macys.com/mock/tnf-thermoball.jpg',
    rating: 4.7,
    reviewCount: 678,
    variants: [
      { id: 'var-020-1', sku: 'MCY-OW-020-BLK-S', size: 'S', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 15, isAvailable: true },
      { id: 'var-020-2', sku: 'MCY-OW-020-BLK-M', size: 'M', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 20, isAvailable: true },
      { id: 'var-020-3', sku: 'MCY-OW-020-BLK-L', size: 'L', color: 'Black', colorHex: '#000000', priceModifier: 0, inventoryCount: 18, isAvailable: true },
      { id: 'var-020-4', sku: 'MCY-OW-020-NAV-M', size: 'M', color: 'Navy', colorHex: '#000080', priceModifier: 0, inventoryCount: 12, isAvailable: true },
      { id: 'var-020-5', sku: 'MCY-OW-020-GRN-L', size: 'L', color: 'Forest Green', colorHex: '#228B22', priceModifier: 0, inventoryCount: 8, isAvailable: true },
    ],
  },
];

export const mockPromotions: Promotion[] = [
  {
    id: 'promo-001',
    code: 'SAVE20',
    name: '20% Off Your Purchase',
    description: 'Take 20% off your entire purchase. Excludes beauty and fragrances.',
    discountType: 'percentage',
    discountValue: 20,
    minPurchase: 50,
    maxDiscount: 100,
    applicableCategories: ['Womens', 'Mens', 'Kids', 'Home', 'Handbags', 'Jewelry'],
    startsAt: new Date('2024-01-01'),
    endsAt: new Date('2025-12-31'),
    isActive: true,
  },
  {
    id: 'promo-002',
    code: 'BEAUTY15',
    name: '15% Off Beauty',
    description: 'Take 15% off all beauty products including skincare, makeup, and fragrances.',
    discountType: 'percentage',
    discountValue: 15,
    minPurchase: 0,
    applicableCategories: ['Beauty'],
    startsAt: new Date('2024-01-01'),
    endsAt: new Date('2025-12-31'),
    isActive: true,
  },
  {
    id: 'promo-003',
    code: 'FREESHIP',
    name: 'Free Shipping',
    description: 'Free standard shipping on orders over $75.',
    discountType: 'fixed',
    discountValue: 9.95,
    minPurchase: 75,
    startsAt: new Date('2024-01-01'),
    endsAt: new Date('2025-12-31'),
    isActive: true,
  },
  {
    id: 'promo-004',
    code: 'NEWCUSTOMER',
    name: 'New Customer Discount',
    description: 'Welcome! Take $25 off your first order of $100 or more.',
    discountType: 'fixed',
    discountValue: 25,
    minPurchase: 100,
    startsAt: new Date('2024-01-01'),
    endsAt: new Date('2025-12-31'),
    isActive: true,
  },
  {
    id: 'promo-005',
    code: 'HOLIDAY30',
    name: 'Holiday Special',
    description: 'Take 30% off select holiday items. Limited time offer.',
    discountType: 'percentage',
    discountValue: 30,
    minPurchase: 0,
    maxDiscount: 150,
    applicableProducts: ['prod-014', 'prod-015', 'prod-010'],
    startsAt: new Date('2024-11-01'),
    endsAt: new Date('2025-01-15'),
    isActive: true,
  },
];

export const mockPolicies: Policy[] = [
  {
    id: 'policy-001',
    policyType: 'return',
    title: 'Return Policy',
    summary: 'Most items can be returned within 90 days of purchase. Some exclusions apply.',
    fullText: `MACY'S RETURN POLICY

Most items purchased at Macy's can be returned within 90 days of purchase for a full refund. Items must be in their original condition with tags attached.

EXCEPTIONS:
- Final Sale items cannot be returned
- Beauty items must be returned within 60 days and in original packaging
- Electronics must be returned within 30 days
- Furniture and mattresses have a 7-day return window

HOW TO RETURN:
1. In-store: Bring your item and receipt to any Macy's location
2. By mail: Use the prepaid shipping label included with your order
3. Free returns on orders over $25

Note: Refunds are processed to the original payment method within 5-7 business days.`,
    effectiveDate: new Date('2024-01-01'),
  },
  {
    id: 'policy-002',
    policyType: 'shipping',
    title: 'Shipping Policy',
    summary: 'Free shipping on orders over $25. Standard delivery in 3-6 business days.',
    fullText: `MACY'S SHIPPING POLICY

SHIPPING OPTIONS:
- Standard Shipping (3-6 business days): FREE on orders over $25, $9.95 for orders under $25
- Express Shipping (2-3 business days): $14.95
- Same-Day Delivery (select areas): $14.95 for orders over $25

PROCESSING TIME:
Orders are typically processed within 1-2 business days. Orders placed after 2 PM EST will be processed the next business day.

RESTRICTIONS:
- Some items may not be eligible for express or same-day delivery
- P.O. boxes are not eligible for express shipping
- Furniture and large items have special shipping rates

TRACKING:
You will receive a shipping confirmation email with tracking information once your order ships.`,
    effectiveDate: new Date('2024-01-01'),
  },
  {
    id: 'policy-003',
    policyType: 'price_match',
    title: 'Price Match Policy',
    summary: 'We match our own prices and select competitor prices within 10 days of purchase.',
    fullText: `MACY'S PRICE MATCH POLICY

WHAT WE MATCH:
- Macy's own price reductions within 10 days of purchase
- Select competitor prices (Amazon, Nordstrom, Bloomingdale's, Kohl's)

HOW TO REQUEST:
1. Contact Customer Service at 1-800-289-6229
2. Visit your local Macy's with proof of the lower price
3. Chat with us online at macys.com

EXCLUSIONS:
- Doorbusters and lightning deals
- Clearance items
- Third-party marketplace sellers
- Items not sold by the competitor directly
- Beauty products

REFUND:
Price adjustments are issued as a refund to your original payment method or as Macy's store credit.`,
    effectiveDate: new Date('2024-01-01'),
  },
  {
    id: 'policy-004',
    policyType: 'warranty',
    title: 'Warranty Information',
    summary: 'Manufacturer warranties vary by product. Extended warranties available for electronics and appliances.',
    fullText: `MACY'S WARRANTY INFORMATION

MANUFACTURER WARRANTIES:
Product warranties are provided by the manufacturer and vary by brand and product type. Please refer to product documentation for specific warranty terms.

EXTENDED WARRANTIES:
Macy's offers extended protection plans for:
- Electronics: 2-year or 3-year plans
- Major appliances: 3-year or 5-year plans
- Furniture: 5-year protection plans

WHAT'S COVERED:
Extended warranties typically cover:
- Mechanical and electrical failures
- Power surge damage
- Normal wear and tear (furniture plans)

HOW TO FILE A CLAIM:
Contact Macy's Customer Service or visit macys.com/warranty with your receipt and warranty documentation.`,
    effectiveDate: new Date('2024-01-01'),
  },
  {
    id: 'policy-005',
    policyType: 'privacy',
    title: 'Privacy Policy',
    summary: 'We protect your personal information and never sell your data to third parties.',
    fullText: `MACY'S PRIVACY POLICY SUMMARY

WHAT WE COLLECT:
- Name, email, and contact information
- Payment information (encrypted and secure)
- Shopping preferences and history
- Device and browsing information

HOW WE USE IT:
- Process your orders and payments
- Send order updates and delivery notifications
- Personalize your shopping experience
- Send marketing communications (with your consent)

YOUR RIGHTS:
- Access your personal data
- Request deletion of your data
- Opt-out of marketing communications
- Control cookie preferences

DATA SECURITY:
We use industry-standard encryption and security measures to protect your information. We never sell your personal data to third parties.

CONTACT:
For privacy inquiries, email privacy@macys.com or call 1-800-289-6229.`,
    effectiveDate: new Date('2024-01-01'),
  },
];

// Helper functions
export function getProductById(id: string): Product | undefined {
  return mockProducts.find(p => p.id === id);
}

export function getPromotionByCode(code: string): Promotion | undefined {
  const normalizedCode = code.toUpperCase();
  return mockPromotions.find(p => p.code === normalizedCode && p.isActive);
}

export function getPolicyByType(type: string): Policy | undefined {
  return mockPolicies.find(p => p.policyType === type);
}
