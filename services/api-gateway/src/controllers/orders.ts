import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../db';
import { createLogger } from '../utils/logger';
import { generateOrderNumber } from '../utils/order';

const logger = createLogger();

export const createOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const {
      shippingAddressId,
      paymentMethod,
      couponCode,
      useClubCash = false,
    } = req.body;

    // Get cart items
    const cartItems = await db('cart')
      .select(
        'cart.*',
        'products.price',
        'products.mrp',
        'products.tax_rate',
        'products.title',
        'products.inventory_count'
      )
      .leftJoin('products', 'cart.product_id', 'products.id')
      .where('cart.user_id', userId);

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Validate inventory
    for (const item of cartItems) {
      if (item.inventory_count < item.quantity) {
        return res.status(400).json({
          error: `Insufficient inventory for ${item.title}`,
        });
      }
    }

    // Get shipping address
    const address = await db('addresses')
      .where({ id: shippingAddressId, user_id: userId })
      .first();

    if (!address) {
      return res.status(400).json({ error: 'Invalid shipping address' });
    }

    // Calculate totals
    let subtotal = 0;
    let taxAmount = 0;
    const orderItems = cartItems.map((item) => {
      const itemSubtotal = parseFloat(item.price) * item.quantity;
      const itemTax = (itemSubtotal * parseFloat(item.tax_rate || 0)) / 100;
      subtotal += itemSubtotal;
      taxAmount += itemTax;
      return {
        productId: item.product_id,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        mrp: item.mrp,
        variantSelection: item.variant_selection,
        subtotal: itemSubtotal,
        tax: itemTax,
      };
    });

    // Get pincode delivery info
    const pincodeInfo = await db('pincode_delivery')
      .where({ pincode: address.pincode })
      .first();

    const shippingAmount = pincodeInfo?.delivery_charge || 0;

    // Apply coupon if provided
    let discountAmount = 0;
    let promotionId = null;
    if (couponCode) {
      const promotion = await db('promotions')
        .where({ code: couponCode, is_active: true })
        .where('valid_from', '<=', new Date())
        .where(function () {
          this.whereNull('valid_until').orWhere('valid_until', '>=', new Date());
        })
        .first();

      if (promotion && (!promotion.max_uses || promotion.used_count < promotion.max_uses)) {
        promotionId = promotion.id;
        if (promotion.type === 'percentage') {
          discountAmount = (subtotal * parseFloat(promotion.value)) / 100;
        } else if (promotion.type === 'fixed') {
          discountAmount = parseFloat(promotion.value);
        } else if (promotion.type === 'free_shipping') {
          discountAmount = shippingAmount;
        }
      }
    }

    // Apply club cash if requested
    let clubCashUsed = 0;
    if (useClubCash) {
      const clubCash = await db('club_cash')
        .where({ user_id: userId })
        .first();

      if (clubCash && clubCash.balance > 0) {
        clubCashUsed = Math.min(clubCash.balance, subtotal);
        discountAmount += clubCashUsed;
      }
    }

    const totalAmount = subtotal + taxAmount + shippingAmount - discountAmount;

    // Create order
    const orderNumber = generateOrderNumber();
    const [order] = await db('orders')
      .insert({
        order_number: orderNumber,
        user_id: userId,
        items: orderItems,
        subtotal,
        tax_amount: taxAmount,
        shipping_amount: shippingAmount,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'cod' ? 'pending' : 'pending',
        shipping_address_id: shippingAddressId,
        shipping_pincode: address.pincode,
        status: 'pending',
      })
      .returning('*');

    // Clear cart
    await db('cart').where({ user_id: userId }).delete();

    // Update inventory (reserve)
    for (const item of cartItems) {
      await db('inventory')
        .where({ product_id: item.product_id })
        .decrement('qty', item.quantity)
        .increment('reserved_qty', item.quantity);
    }

    // Update promotion usage
    if (promotionId) {
      await db('promotions')
        .where({ id: promotionId })
        .increment('used_count', 1);

      await db('coupon_usage').insert({
        promotion_id: promotionId,
        user_id: userId,
        order_id: order.id,
      });
    }

    // Update club cash if used
    if (clubCashUsed > 0) {
      await db('club_cash')
        .where({ user_id: userId })
        .decrement('balance', clubCashUsed)
        .increment('spent', clubCashUsed);

      const clubCash = await db('club_cash').where({ user_id: userId }).first();
      await db('club_cash_transactions').insert({
        club_cash_id: clubCash.id,
        type: 'spent',
        amount: clubCashUsed,
        order_id: order.id,
        description: `Used for order ${orderNumber}`,
      });
    }

    res.status(201).json({
      order,
      message: 'Order created successfully',
    });
  } catch (error) {
    logger.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
};

export const getOrders = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { page = '1', limit = '20' } = req.query;

    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    const orders = await db('orders')
      .where({ user_id: userId })
      .orderBy('created_at', 'desc')
      .limit(limitNum)
      .offset(offset);

    const [{ total }] = await db('orders')
      .where({ user_id: userId })
      .count('* as total');

    res.json({
      orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: parseInt(total as string, 10),
      },
    });
  } catch (error) {
    logger.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

export const getOrderById = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const order = await db('orders')
      .select('orders.*', 'addresses.*')
      .leftJoin('addresses', 'orders.shipping_address_id', 'addresses.id')
      .where('orders.id', id)
      .where('orders.user_id', userId)
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    logger.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

export const cancelOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const order = await db('orders')
      .where({ id, user_id: userId })
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ error: 'Order cannot be cancelled' });
    }

    await db('orders')
      .where({ id })
      .update({ status: 'cancelled', updated_at: new Date() });

    // Restore inventory
    const items = order.items as any[];
    for (const item of items) {
      await db('inventory')
        .where({ product_id: item.productId })
        .increment('qty', item.quantity)
        .decrement('reserved_qty', item.quantity);
    }

    res.json({ message: 'Order cancelled' });
  } catch (error) {
    logger.error('Cancel order error:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
};

export const trackOrder = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const order = await db('orders')
      .where({ id, user_id: userId })
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Build tracking timeline
    const timeline = [
      {
        status: 'pending',
        label: 'Order Placed',
        date: order.created_at,
        completed: true,
      },
    ];

    if (order.status !== 'pending') {
      timeline.push({
        status: 'confirmed',
        label: 'Order Confirmed',
        date: order.updated_at,
        completed: true,
      });
    }

    if (['shipped', 'delivered'].includes(order.status)) {
      timeline.push({
        status: 'shipped',
        label: 'Shipped',
        date: order.shipped_at || order.updated_at,
        completed: true,
      });
    }

    if (order.status === 'delivered') {
      timeline.push({
        status: 'delivered',
        label: 'Delivered',
        date: order.delivered_at || order.updated_at,
        completed: true,
      });
    }

    res.json({
      order,
      timeline,
      trackingNumber: order.tracking_number,
    });
  } catch (error) {
    logger.error('Track order error:', error);
    res.status(500).json({ error: 'Failed to track order' });
  }
};

