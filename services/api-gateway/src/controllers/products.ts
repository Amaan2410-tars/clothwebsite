import { Request, Response } from 'express';
import { db } from '../db';
import { createLogger } from '../utils/logger';

const logger = createLogger();

export const getProducts = async (req: Request, res: Response) => {
  try {
    const {
      category,
      brand,
      minPrice,
      maxPrice,
      rating,
      inStock,
      page = '1',
      limit = '20',
      sort = 'created_at',
      order = 'desc',
    } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    let query = db('products')
      .select('products.*', 'categories.name as category_name', 'categories.slug as category_slug')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.is_published', true);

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

    if (rating) {
      query = query.where('products.rating_average', '>=', parseFloat(rating as string));
    }

    if (inStock === 'true') {
      query = query.where('products.inventory_count', '>', 0);
    }

    // Sorting
    const validSorts = ['created_at', 'price', 'rating_average', 'title'];
    const sortField = validSorts.includes(sort as string) ? sort : 'created_at';
    query = query.orderBy(`products.${sortField}`, order as 'asc' | 'desc');

    // Get total count
    const countQuery = query.clone().clearSelect().clearOrder().count('* as total');
    const [{ total }] = await countQuery;
    const totalCount = parseInt(total as string, 10);

    // Get paginated results
    const products = await query.limit(limitNum).offset(offset);

    res.json({
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limitNum),
      },
    });
  } catch (error) {
    logger.error('Get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

export const getProductById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const product = await db('products')
      .select('products.*', 'categories.name as category_name', 'categories.slug as category_slug')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.id', id)
      .where('products.is_published', true)
      .first();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get reviews
    const reviews = await db('reviews')
      .select('reviews.*', 'users.name as user_name')
      .leftJoin('users', 'reviews.user_id', 'users.id')
      .where('reviews.product_id', id)
      .where('reviews.is_approved', true)
      .orderBy('reviews.created_at', 'desc')
      .limit(10);

    // Get similar products (same category)
    const similarProducts = await db('products')
      .where('category_id', product.category_id)
      .where('id', '!=', id)
      .where('is_published', true)
      .limit(8);

    res.json({
      ...product,
      reviews,
      similarProducts,
    });
  } catch (error) {
    logger.error('Get product error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
};

export const getProductAvailability = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { pincode } = req.query;

    if (!pincode) {
      return res.status(400).json({ error: 'Pincode required' });
    }

    const product = await db('products').where({ id }).first();
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check pincode delivery info
    const pincodeInfo = await db('pincode_delivery')
      .where({ pincode: pincode as string })
      .first();

    if (!pincodeInfo) {
      return res.json({
        available: false,
        message: 'Delivery not available for this pincode',
      });
    }

    // Check inventory for this pincode
    const inventory = await db('inventory')
      .where({ product_id: id, pincode: pincode as string })
      .sum('qty as total_qty')
      .first();

    const availableQty = inventory?.total_qty || 0;
    const isAvailable = availableQty > 0 || product.inventory_count > 0;

    // Calculate delivery options
    const deliveryOptions = [];
    if (pincodeInfo.same_day_available && isAvailable) {
      deliveryOptions.push({
        type: 'same_day',
        label: 'Same Day Delivery',
        date: new Date().toISOString().split('T')[0],
        charge: 0, // or calculate based on product weight
      });
    }
    if (pincodeInfo.next_day_available && isAvailable) {
      deliveryOptions.push({
        type: 'next_day',
        label: 'Next Day Delivery',
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        charge: 0,
      });
    }
    deliveryOptions.push({
      type: 'standard',
      label: 'Standard Delivery',
      days: pincodeInfo.standard_delivery_days,
      charge: pincodeInfo.delivery_charge,
    });

    res.json({
      available: isAvailable,
      quantity: availableQty || product.inventory_count,
      pincode: pincodeInfo.pincode,
      city: pincodeInfo.city,
      state: pincodeInfo.state,
      codAvailable: pincodeInfo.cod_available,
      deliveryOptions,
    });
  } catch (error) {
    logger.error('Get availability error:', error);
    res.status(500).json({ error: 'Failed to check availability' });
  }
};

