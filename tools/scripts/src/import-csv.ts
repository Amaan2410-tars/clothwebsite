import fs from 'fs';
import { parse } from 'csv-parse/sync';
import knex from 'knex';
import config from '../../../services/api-gateway/knexfile';
import dotenv from 'dotenv';

dotenv.config();

const db = knex(config.development);

interface ProductRow {
  sku: string;
  title: string;
  brand: string;
  category: string;
  price: string;
  mrp: string;
  tax_rate: string;
  description: string;
  image_urls: string;
  variants_json: string;
  inventory_count: string;
}

async function importCSV(filePath: string) {
  try {
    console.log(`📥 Importing products from ${filePath}...`);

    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const records: ProductRow[] = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
    });

    console.log(`Found ${records.length} products to import`);

    // Get category map
    const categories = await db('categories').select('id', 'slug');
    const categoryMap = new Map(categories.map((c: any) => [c.slug, c.id]));

    let imported = 0;
    let errors = 0;

    for (const record of records) {
      try {
        const categoryId = categoryMap.get(record.category.toLowerCase());
        if (!categoryId) {
          console.warn(`⚠️  Category not found: ${record.category}, skipping ${record.sku}`);
          errors++;
          continue;
        }

        const images = record.image_urls
          ? record.image_urls.split('|').filter((url) => url.trim())
          : [];

        const variants = record.variants_json
          ? JSON.parse(record.variants_json)
          : {};

        // Check if product exists
        const existing = await db('products').where('sku', record.sku).first();
        if (existing) {
          console.log(`⏭️  SKU ${record.sku} already exists, skipping`);
          continue;
        }

        await db('products').insert({
          sku: record.sku,
          title: record.title,
          brand: record.brand,
          description: record.description || '',
          category_id: categoryId,
          price: parseFloat(record.price),
          mrp: parseFloat(record.mrp),
          tax_rate: parseFloat(record.tax_rate) || 12,
          images: JSON.stringify(images),
          variants: JSON.stringify(variants),
          inventory_count: parseInt(record.inventory_count) || 0,
          is_published: true,
        });

        imported++;
        if (imported % 10 === 0) {
          console.log(`✅ Imported ${imported} products...`);
        }
      } catch (error) {
        console.error(`❌ Error importing ${record.sku}:`, error);
        errors++;
      }
    }

    console.log(`\n🎉 Import completed!`);
    console.log(`✅ Imported: ${imported}`);
    console.log(`❌ Errors: ${errors}`);
  } catch (error) {
    console.error('❌ Import failed:', error);
    throw error;
  } finally {
    await db.destroy();
  }
}

const filePath = process.argv[2];
if (!filePath) {
  console.error('Usage: npm run import-csv <path-to-csv-file>');
  process.exit(1);
}

importCSV(filePath);

