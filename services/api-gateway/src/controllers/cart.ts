import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../db';
import { createLogger } from '../utils/logger';

const logger = createLogger();

export const getCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const cartItems = await db('cart')
      .select(
        'cart.*',
        'products.title',
        'products.price',
        'products.mrp',
        'products.images',
        'products.inventory_count',
        'products.sku'
      )
      .leftJoin('products', 'cart.product_id', 'products.id')
      .where('cart.user_id', userId)
      .orderBy('cart.created_at', 'desc');

    // Calculate totals
    let subtotal = 0;
    const items = cartItems.map((item) => {
      const itemTotal = parseFloat(item.price) * item.quantity;
      subtotal += itemTotal;
      return {
        ...item,
        itemTotal,
      };
    });

    res.json({
      items,
      subtotal,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    });
  } catch (error) {
    logger.error('Get cart error:', error);
    res.status(500).json({ error: 'Failed to fetch cart' });
  }
};

export const addToCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { productId, quantity = 1, variantSelection = {} } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID required' });
    }

    // Check if product exists and is available
    const product = await db('products')
      .where({ id: productId, is_published: true })
      .first();

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.inventory_count < quantity) {
      return res.status(400).json({ error: 'Insufficient inventory' });
    }

    // Check if item already in cart with same variant
    const existing = await db('cart')
      .where({
        user_id: userId,
        product_id: productId,
        variant_selection: JSON.stringify(variantSelection),
      })
      .first();

    if (existing) {
      // Update quantity
      const newQuantity = existing.quantity + quantity;
      if (product.inventory_count < newQuantity) {
        return res.status(400).json({ error: 'Insufficient inventory' });
      }

      await db('cart')
        .where({ id: existing.id })
        .update({ quantity: newQuantity, updated_at: new Date() });

      return res.json({ message: 'Cart updated', cartItemId: existing.id });
    }

    // Add new item
    const [cartItem] = await db('cart')
      .insert({
        user_id: userId,
        product_id: productId,
        quantity,
        variant_selection: variantSelection,
      })
      .returning('*');

    res.status(201).json({ message: 'Added to cart', cartItem });
  } catch (error) {
    logger.error('Add to cart error:', error);
    res.status(500).json({ error: 'Failed to add to cart' });
  }
};

export const updateCartItem = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: 'Valid quantity required' });
    }

    const cartItem = await db('cart').where({ id, user_id: userId }).first();
    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    // Check inventory
    const product = await db('products').where({ id: cartItem.product_id }).first();
    if (product.inventory_count < quantity) {
      return res.status(400).json({ error: 'Insufficient inventory' });
    }

    await db('cart')
      .where({ id })
      .update({ quantity, updated_at: new Date() });

    res.json({ message: 'Cart item updated' });
  } catch (error) {
    logger.error('Update cart error:', error);
    res.status(500).json({ error: 'Failed to update cart' });
  }
};

export const removeFromCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const deleted = await db('cart').where({ id, user_id: userId }).delete();

    if (!deleted) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    logger.error('Remove from cart error:', error);
    res.status(500).json({ error: 'Failed to remove from cart' });
  }
};

export const clearCart = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    await db('cart').where({ user_id: userId }).delete();

    res.json({ message: 'Cart cleared' });
  } catch (error) {
    logger.error('Clear cart error:', error);
    res.status(500).json({ error: 'Failed to clear cart' });
  }
};

