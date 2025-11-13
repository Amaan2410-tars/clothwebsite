import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../db';
import { createLogger } from '../utils/logger';

const logger = createLogger();

export const getProducts = async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '50', search } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    let query = db('products')
      .select('products.*', 'categories.name as category_name')
      .leftJoin('categories', 'products.category_id', 'categories.id');

    if (search) {
      const searchTerm = `%${(search as string).toLowerCase()}%`;
      query = query.where((builder) => {
        builder
          .whereRaw('LOWER(products.title) LIKE ?', [searchTerm])
          .orWhereRaw('LOWER(products.sku) LIKE ?', [searchTerm]);
      });
    }

    const products = await query
      .orderBy('products.created_at', 'desc')
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await query.clone().clearSelect().clearOrder().count('* as total');

    res.json({
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: parseInt(total as string, 10),
      },
    });
  } catch (error) {
    logger.error('Admin get products error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const {
      sku,
      title,
      brand,
      description,
      categoryId,
      price,
      mrp,
      taxRate,
      weight,
      dimensions,
      images,
      attributes,
      variants,
      inventoryCount,
      isPublished,
    } = req.body;

    if (!sku || !title || !price || !mrp) {
      return res.status(400).json({ error: 'SKU, title, price, and MRP required' });
    }

    // Check if SKU exists
    const existing = await db('products').where({ sku }).first();
    if (existing) {
      return res.status(400).json({ error: 'SKU already exists' });
    }

    const [product] = await db('products')
      .insert({
        sku,
        title,
        brand,
        description,
        category_id: categoryId,
        price,
        mrp,
        tax_rate: taxRate || 0,
        weight,
        dimensions: dimensions ? JSON.stringify(dimensions) : null,
        images: images ? JSON.stringify(images) : [],
        attributes: attributes ? JSON.stringify(attributes) : {},
        variants: variants ? JSON.stringify(variants) : {},
        inventory_count: inventoryCount || 0,
        is_published: isPublished || false,
      })
      .returning('*');

    res.status(201).json({ product });
  } catch (error) {
    logger.error('Create product error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Convert JSON fields if provided
    if (updates.dimensions) {
      updates.dimensions = JSON.stringify(updates.dimensions);
    }
    if (updates.images) {
      updates.images = JSON.stringify(updates.images);
    }
    if (updates.attributes) {
      updates.attributes = JSON.stringify(updates.attributes);
    }
    if (updates.variants) {
      updates.variants = JSON.stringify(updates.variants);
    }

    // Map camelCase to snake_case
    const dbUpdates: any = { updated_at: new Date() };
    if (updates.categoryId) dbUpdates.category_id = updates.categoryId;
    if (updates.taxRate !== undefined) dbUpdates.tax_rate = updates.taxRate;
    if (updates.inventoryCount !== undefined) dbUpdates.inventory_count = updates.inventoryCount;
    if (updates.isPublished !== undefined) dbUpdates.is_published = updates.isPublished;

    Object.keys(updates).forEach((key) => {
      if (!['categoryId', 'taxRate', 'inventoryCount', 'isPublished'].includes(key)) {
        dbUpdates[key] = updates[key];
      }
    });

    await db('products').where({ id }).update(dbUpdates);

    const product = await db('products').where({ id }).first();

    res.json({ product });
  } catch (error) {
    logger.error('Update product error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = await db('products').where({ id }).delete();

    if (!deleted) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted' });
  } catch (error) {
    logger.error('Delete product error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '50', status } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    let query = db('orders')
      .select('orders.*', 'users.name as user_name', 'users.email as user_email')
      .leftJoin('users', 'orders.user_id', 'users.id');

    if (status) {
      query = query.where('orders.status', status);
    }

    const orders = await query
      .orderBy('orders.created_at', 'desc')
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await query.clone().clearSelect().clearOrder().count('* as total');

    res.json({
      orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: parseInt(total as string, 10),
      },
    });
  } catch (error) {
    logger.error('Admin get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, trackingNumber } = req.body;

    const validStatuses = [
      'pending',
      'confirmed',
      'processing',
      'shipped',
      'delivered',
      'cancelled',
      'returned',
      'refunded',
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updates: any = {
      status,
      updated_at: new Date(),
    };

    if (status === 'shipped' && !trackingNumber) {
      return res.status(400).json({ error: 'Tracking number required for shipped status' });
    }

    if (trackingNumber) {
      updates.tracking_number = trackingNumber;
      updates.shipped_at = new Date();
    }

    if (status === 'delivered') {
      updates.delivered_at = new Date();
    }

    await db('orders').where({ id }).update(updates);

    res.json({ message: 'Order status updated' });
  } catch (error) {
    logger.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalOrders,
      todayOrders,
      totalRevenue,
      todayRevenue,
      totalProducts,
      totalUsers,
      pendingOrders,
    ] = await Promise.all([
      db('orders').count('* as count').first(),
      db('orders').where('created_at', '>=', today).count('* as count').first(),
      db('orders').where('payment_status', 'paid').sum('total_amount as total').first(),
      db('orders')
        .where('payment_status', 'paid')
        .where('created_at', '>=', today)
        .sum('total_amount as total')
        .first(),
      db('products').count('* as count').first(),
      db('users').count('* as count').first(),
      db('orders').where('status', 'pending').count('* as count').first(),
    ]);

    res.json({
      stats: {
        totalOrders: parseInt(totalOrders?.count as string, 10) || 0,
        todayOrders: parseInt(todayOrders?.count as string, 10) || 0,
        totalRevenue: parseFloat(totalRevenue?.total as string) || 0,
        todayRevenue: parseFloat(todayRevenue?.total as string) || 0,
        totalProducts: parseInt(totalProducts?.count as string, 10) || 0,
        totalUsers: parseInt(totalUsers?.count as string, 10) || 0,
        pendingOrders: parseInt(pendingOrders?.count as string, 10) || 0,
      },
    });
  } catch (error) {
    logger.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

