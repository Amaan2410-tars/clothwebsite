/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  // Users table
  await knex.schema.createTable('users', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('name', 255).notNullable();
    table.string('phone', 20).unique();
    table.string('email', 255).unique();
    table.string('hashed_password', 255);
    table.jsonb('preferences').defaultTo('{}');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.timestamp('last_login');
    table.boolean('is_active').defaultTo(true);
    table.boolean('is_admin').defaultTo(false);
    table.index(['email', 'phone']);
  });

  // Children table (for personalization)
  await knex.schema.createTable('children', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.date('dob').notNullable();
    table.enum('gender', ['male', 'female', 'other']).notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['user_id']);
  });

  // Addresses table
  await knex.schema.createTable('addresses', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.string('pincode', 10).notNullable();
    table.string('city', 100).notNullable();
    table.string('state', 100).notNullable();
    table.string('line1', 255).notNullable();
    table.string('line2', 255);
    table.string('label', 50).defaultTo('Home'); // Home, Work, etc.
    table.boolean('is_default').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['user_id', 'pincode']);
  });

  // Categories table (hierarchical)
  await knex.schema.createTable('categories', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('parent_id').references('id').inTable('categories').onDelete('SET NULL');
    table.string('name', 255).notNullable();
    table.string('slug', 255).notNullable().unique();
    table.text('description');
    table.string('image_url', 500);
    table.integer('sort_order').defaultTo(0);
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['parent_id', 'slug']);
  });

  // Products table
  await knex.schema.createTable('products', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('sku', 100).notNullable().unique();
    table.string('title', 500).notNullable();
    table.string('brand', 255);
    table.text('description');
    table.uuid('category_id').references('id').inTable('categories').onDelete('SET NULL');
    table.decimal('price', 10, 2).notNullable();
    table.decimal('mrp', 10, 2).notNullable();
    table.decimal('tax_rate', 5, 2).defaultTo(0); // GST rate
    table.decimal('weight', 10, 2); // in grams
    table.jsonb('dimensions'); // {length, width, height}
    table.jsonb('images').defaultTo('[]'); // array of image URLs
    table.jsonb('attributes').defaultTo('{}'); // color, material, age_group, etc.
    table.jsonb('variants').defaultTo('{}'); // size, color variants
    table.integer('inventory_count').defaultTo(0);
    table.boolean('is_published').defaultTo(false);
    table.decimal('rating_average', 3, 2).defaultTo(0);
    table.integer('rating_count').defaultTo(0);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['category_id', 'sku', 'is_published']);
    table.index(['brand']);
  });

  // Inventory table (multi-location support)
  await knex.schema.createTable('inventory', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('product_id').references('id').inTable('products').onDelete('CASCADE');
    table.string('location_id', 50).notNullable(); // warehouse/store identifier
    table.string('pincode', 10); // pincode for location
    table.integer('qty').notNullable().defaultTo(0);
    table.integer('reserved_qty').defaultTo(0); // reserved for orders
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.unique(['product_id', 'location_id']);
    table.index(['pincode', 'product_id']);
  });

  // Pincode delivery mapping
  await knex.schema.createTable('pincode_delivery', (table) => {
    table.string('pincode', 10).primary();
    table.string('city', 100).notNullable();
    table.string('state', 100).notNullable();
    table.boolean('same_day_available').defaultTo(false);
    table.boolean('next_day_available').defaultTo(true);
    table.integer('standard_delivery_days').defaultTo(5);
    table.decimal('delivery_charge', 10, 2).defaultTo(0);
    table.boolean('cod_available').defaultTo(true);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['city', 'state']);
  });

  // Cart table
  await knex.schema.createTable('cart', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.uuid('product_id').references('id').inTable('products').onDelete('CASCADE');
    table.jsonb('variant_selection').defaultTo('{}'); // selected size, color, etc.
    table.integer('quantity').notNullable().defaultTo(1);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.unique(['user_id', 'product_id', 'variant_selection']);
    table.index(['user_id']);
  });

  // Wishlist table
  await knex.schema.createTable('wishlist', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.uuid('product_id').references('id').inTable('products').onDelete('CASCADE');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.unique(['user_id', 'product_id']);
    table.index(['user_id']);
  });

  // Orders table
  await knex.schema.createTable('orders', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('order_number', 50).notNullable().unique();
    table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
    table.jsonb('items').notNullable(); // array of order items
    table.decimal('subtotal', 10, 2).notNullable();
    table.decimal('tax_amount', 10, 2).defaultTo(0);
    table.decimal('shipping_amount', 10, 2).defaultTo(0);
    table.decimal('discount_amount', 10, 2).defaultTo(0);
    table.decimal('total_amount', 10, 2).notNullable();
    table.enum('status', [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'returned',
      'refunded'
    ]).defaultTo('pending');
    table.enum('payment_method', ['card', 'upi', 'netbanking', 'emi', 'cod', 'wallet']).notNullable();
    table.enum('payment_status', ['pending', 'paid', 'failed', 'refunded']).defaultTo('pending');
    table.string('payment_id', 255); // Razorpay/Stripe payment ID
    table.uuid('shipping_address_id').references('id').inTable('addresses');
    table.string('shipping_pincode', 10).notNullable();
    table.string('tracking_number', 100);
    table.timestamp('shipped_at');
    table.timestamp('delivered_at');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['user_id', 'status']);
    table.index(['order_number']);
  });

  // Reviews table
  await knex.schema.createTable('reviews', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('product_id').references('id').inTable('products').onDelete('CASCADE');
    table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('order_id').references('id').inTable('orders').onDelete('SET NULL');
    table.integer('rating').notNullable().checkBetween([1, 5]);
    table.text('comment');
    table.jsonb('images').defaultTo('[]'); // review images
    table.boolean('is_verified_purchase').defaultTo(false);
    table.boolean('is_approved').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['product_id', 'is_approved']);
    table.index(['user_id']);
  });

  // Promotions table
  await knex.schema.createTable('promotions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('code', 50).notNullable().unique();
    table.string('name', 255).notNullable();
    table.enum('type', ['percentage', 'fixed', 'free_shipping']).notNullable();
    table.decimal('value', 10, 2);
    table.decimal('min_purchase', 10, 2).defaultTo(0);
    table.integer('max_uses').defaultTo(null); // null = unlimited
    table.integer('used_count').defaultTo(0);
    table.timestamp('valid_from').notNullable();
    table.timestamp('valid_until');
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['code', 'is_active']);
  });

  // Coupons usage tracking
  await knex.schema.createTable('coupon_usage', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('promotion_id').references('id').inTable('promotions').onDelete('CASCADE');
    table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL');
    table.uuid('order_id').references('id').inTable('orders').onDelete('SET NULL');
    table.timestamp('used_at').defaultTo(knex.fn.now());
    table.index(['promotion_id', 'user_id']);
  });

  // Club cash / Loyalty points
  await knex.schema.createTable('club_cash', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.decimal('balance', 10, 2).defaultTo(0);
    table.decimal('earned', 10, 2).defaultTo(0);
    table.decimal('spent', 10, 2).defaultTo(0);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.unique(['user_id']);
  });

  // Club cash transactions
  await knex.schema.createTable('club_cash_transactions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('club_cash_id').references('id').inTable('club_cash').onDelete('CASCADE');
    table.enum('type', ['earned', 'spent', 'expired', 'refunded']).notNullable();
    table.decimal('amount', 10, 2).notNullable();
    table.string('description', 255);
    table.uuid('order_id').references('id').inTable('orders').onDelete('SET NULL');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.index(['club_cash_id']);
  });

  // Subscriptions table
  await knex.schema.createTable('subscriptions', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.uuid('product_id').references('id').inTable('products').onDelete('CASCADE');
    table.integer('quantity').notNullable().defaultTo(1);
    table.enum('frequency', ['weekly', 'biweekly', 'monthly']).notNullable();
    table.date('next_delivery_date').notNullable();
    table.uuid('shipping_address_id').references('id').inTable('addresses');
    table.boolean('is_active').defaultTo(true);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['user_id', 'is_active']);
  });

  // Notify me (out of stock alerts)
  await knex.schema.createTable('notify_me', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.uuid('product_id').references('id').inTable('products').onDelete('CASCADE');
    table.uuid('user_id').references('id').inTable('users').onDelete('CASCADE');
    table.string('email', 255);
    table.string('phone', 20);
    table.jsonb('variant_preference').defaultTo('{}');
    table.boolean('is_notified').defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.unique(['product_id', 'user_id', 'variant_preference']);
    table.index(['product_id', 'is_notified']);
  });

  // Blog posts
  await knex.schema.createTable('blog_posts', (table) => {
    table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
    table.string('title', 500).notNullable();
    table.string('slug', 500).notNullable().unique();
    table.text('excerpt');
    table.text('content').notNullable();
    table.string('featured_image', 500);
    table.string('author', 255);
    table.jsonb('tags').defaultTo('[]');
    table.string('category', 100); // parenting, health, nutrition, etc.
    table.boolean('is_published').defaultTo(false);
    table.timestamp('published_at');
    table.integer('views').defaultTo(0);
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    table.index(['slug', 'is_published']);
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists('blog_posts');
  await knex.schema.dropTableIfExists('notify_me');
  await knex.schema.dropTableIfExists('subscriptions');
  await knex.schema.dropTableIfExists('club_cash_transactions');
  await knex.schema.dropTableIfExists('club_cash');
  await knex.schema.dropTableIfExists('coupon_usage');
  await knex.schema.dropTableIfExists('promotions');
  await knex.schema.dropTableIfExists('reviews');
  await knex.schema.dropTableIfExists('orders');
  await knex.schema.dropTableIfExists('wishlist');
  await knex.schema.dropTableIfExists('cart');
  await knex.schema.dropTableIfExists('pincode_delivery');
  await knex.schema.dropTableIfExists('inventory');
  await knex.schema.dropTableIfExists('products');
  await knex.schema.dropTableIfExists('categories');
  await knex.schema.dropTableIfExists('addresses');
  await knex.schema.dropTableIfExists('children');
  await knex.schema.dropTableIfExists('users');
};

