import knex from 'knex';
import config from '../../../services/api-gateway/knexfile';
import dotenv from 'dotenv';

dotenv.config();

const db = knex(config.development);

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    // Seed categories
    const categories = await db('categories').insert([
      {
        name: 'Clothing',
        slug: 'clothing',
        description: 'Baby and kids clothing',
        sort_order: 1,
        is_active: true,
      },
      {
        name: 'Diapering',
        slug: 'diapering',
        description: 'Diapers and diapering essentials',
        sort_order: 2,
        is_active: true,
      },
      {
        name: 'Feeding',
        slug: 'feeding',
        description: 'Feeding bottles, utensils, and accessories',
        sort_order: 3,
        is_active: true,
      },
      {
        name: 'Toys',
        slug: 'toys',
        description: 'Toys and games for kids',
        sort_order: 4,
        is_active: true,
      },
      {
        name: 'Nursery',
        slug: 'nursery',
        description: 'Nursery furniture and decor',
        sort_order: 5,
        is_active: true,
      },
      {
        name: 'Moms',
        slug: 'moms',
        description: 'Products for expecting and new moms',
        sort_order: 6,
        is_active: true,
      },
    ]).returning('*');

    console.log(`✅ Created ${categories.length} categories`);

    // Seed pincode delivery data
    const pincodes = [
      { pincode: '110001', city: 'New Delhi', state: 'Delhi', same_day_available: true, next_day_available: true, standard_delivery_days: 2, cod_available: true },
      { pincode: '400001', city: 'Mumbai', state: 'Maharashtra', same_day_available: true, next_day_available: true, standard_delivery_days: 2, cod_available: true },
      { pincode: '560001', city: 'Bangalore', state: 'Karnataka', same_day_available: false, next_day_available: true, standard_delivery_days: 3, cod_available: true },
      { pincode: '600001', city: 'Chennai', state: 'Tamil Nadu', same_day_available: false, next_day_available: true, standard_delivery_days: 3, cod_available: true },
      { pincode: '700001', city: 'Kolkata', state: 'West Bengal', same_day_available: false, next_day_available: true, standard_delivery_days: 4, cod_available: true },
    ];

    await db('pincode_delivery').insert(pincodes);
    console.log(`✅ Created ${pincodes.length} pincode entries`);

    // Seed sample products
    const products = [];
    const brands = ['Pampers', 'Huggies', 'Fisher-Price', 'Carter\'s', 'Gerber', 'Chicco', 'Mamy Poko', 'Johnson\'s'];

    for (let i = 1; i <= 100; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const brand = brands[Math.floor(Math.random() * brands.length)];
      const mrp = Math.floor(Math.random() * 5000) + 500;
      const discount = Math.floor(Math.random() * 40) + 10;
      const price = Math.round(mrp * (1 - discount / 100));

      products.push({
        sku: `LBS-${String(i).padStart(6, '0')}`,
        title: `${brand} Product ${i} - ${category.name}`,
        brand,
        description: `High-quality ${category.name.toLowerCase()} product from ${brand}. Perfect for your little one.`,
        category_id: category.id,
        price,
        mrp,
        tax_rate: 12, // 12% GST
        weight: Math.floor(Math.random() * 2000) + 100,
        images: JSON.stringify([
          `https://via.placeholder.com/500?text=${encodeURIComponent(brand + ' ' + i)}`,
        ]),
        attributes: JSON.stringify({
          age_group: ['0-6 months', '6-12 months', '12-24 months'][Math.floor(Math.random() * 3)],
          material: ['Cotton', 'Polyester', 'Organic'][Math.floor(Math.random() * 3)],
        }),
        variants: JSON.stringify({
          sizes: ['S', 'M', 'L', 'XL'].slice(0, Math.floor(Math.random() * 4) + 1),
          colors: ['Red', 'Blue', 'Pink', 'Yellow'].slice(0, Math.floor(Math.random() * 4) + 1),
        }),
        inventory_count: Math.floor(Math.random() * 100) + 10,
        is_published: true,
        rating_average: (Math.random() * 2 + 3).toFixed(2), // 3-5 rating
        rating_count: Math.floor(Math.random() * 100),
      });
    }

    await db('products').insert(products);
    console.log(`✅ Created ${products.length} products`);

    // Seed inventory for products
    const inventoryEntries = [];
    for (const product of products.slice(0, 50)) {
      for (const pincode of pincodes) {
        inventoryEntries.push({
          product_id: product.id || (await db('products').where('sku', product.sku).first()).id,
          location_id: `WH-${pincode.pincode}`,
          pincode: pincode.pincode,
          qty: Math.floor(Math.random() * 50) + 5,
        });
      }
    }

    // Get product IDs first
    const productIds = await db('products').select('id', 'sku');
    const productMap = new Map(productIds.map((p: any) => [p.sku, p.id]));

    const inventoryToInsert = products.slice(0, 50).flatMap((product) =>
      pincodes.map((pincode) => ({
        product_id: productMap.get(product.sku),
        location_id: `WH-${pincode.pincode}`,
        pincode: pincode.pincode,
        qty: Math.floor(Math.random() * 50) + 5,
      }))
    );

    await db('inventory').insert(inventoryToInsert);
    console.log(`✅ Created ${inventoryToInsert.length} inventory entries`);

    // Seed promotions
    await db('promotions').insert([
      {
        code: 'WELCOME10',
        name: 'Welcome Offer',
        type: 'percentage',
        value: 10,
        min_purchase: 500,
        valid_from: new Date(),
        is_active: true,
      },
      {
        code: 'FREESHIP',
        name: 'Free Shipping',
        type: 'free_shipping',
        min_purchase: 499,
        valid_from: new Date(),
        is_active: true,
      },
    ]);
    console.log('✅ Created promotions');

    console.log('🎉 Seeding completed!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    await db.destroy();
  }
}

seed();

