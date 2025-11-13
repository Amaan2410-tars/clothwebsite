import { Request, Response } from 'express';
import { db } from '../db';
import { createLogger } from '../utils/logger';

const logger = createLogger();

export const searchProducts = async (req: Request, res: Response) => {
  try {
    const { q, category, brand, minPrice, maxPrice, page = '1', limit = '20' } = req.query;

    if (!q || (q as string).trim().length === 0) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    const searchTerm = `%${(q as string).toLowerCase()}%`;

    let query = db('products')
      .select('products.*', 'categories.name as category_name')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.is_published', true)
      .where((builder) => {
        builder
          .whereRaw('LOWER(products.title) LIKE ?', [searchTerm])
          .orWhereRaw('LOWER(products.brand) LIKE ?', [searchTerm])
          .orWhereRaw('LOWER(products.description) LIKE ?', [searchTerm]);
      });

    if (category) {
      query = query.where('categories.slug', category);
    }

    if (brand) {
      query = query.where('products.brand', brand);
    }

    if (minPrice) {
      query = query.where('products.price', '>=', parseFloat(minPrice as string));
    }

    if (maxPrice) {
      query = query.where('products.price', '<=', parseFloat(maxPrice as string));
    }

    // Get total count
    const countQuery = query.clone().clearSelect().clearOrder().count('* as total');
    const [{ total }] = await countQuery;
    const totalCount = parseInt(total as string, 10);

    // Get results
    const products = await query
      .orderBy('products.rating_average', 'desc')
      .orderBy('products.created_at', 'desc')
      .limit(limitNum)
      .offset(offset);

    res.json({
      query: q,
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (error) {
    logger.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
};

export const getSuggestions = async (req: Request, res: Response) => {
  try {
    const { q } = req.query;

    if (!q || (q as string).trim().length < 2) {
      return res.json({ suggestions: [] });
    }

    const searchTerm = `%${(q as string).toLowerCase()}%`;

    // Get product title suggestions
    const productSuggestions = await db('products')
      .select('title', 'id')
      .where('is_published', true)
      .whereRaw('LOWER(title) LIKE ?', [searchTerm])
      .limit(5);

    // Get category suggestions
    const categorySuggestions = await db('categories')
      .select('name', 'slug')
      .where('is_active', true)
      .whereRaw('LOWER(name) LIKE ?', [searchTerm])
      .limit(3);

    // Get brand suggestions
    const brandSuggestions = await db('products')
      .select('brand')
      .where('is_published', true)
      .whereRaw('LOWER(brand) LIKE ?', [searchTerm])
      .distinct()
      .limit(3);

    res.json({
      suggestions: {
        products: productSuggestions,
        categories: categorySuggestions,
        brands: brandSuggestions.map((b) => ({ name: b.brand })),
      },
    });
  } catch (error) {
    logger.error('Get suggestions error:', error);
    res.status(500).json({ error: 'Failed to get suggestions' });
  }
};

