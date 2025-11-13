import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Request } from 'express';
import { db } from '../db';
import { createLogger } from '../utils/logger';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const logger = createLogger();

// Initialize Razorpay
const razorpay = process.env.RAZORPAY_KEY_ID
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    })
  : null;

export const createPayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { orderId, method = 'card' } = req.body;

    const order = await db('orders')
      .where({ id: orderId, user_id: userId })
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.payment_status === 'paid') {
      return res.status(400).json({ error: 'Order already paid' });
    }

    // For COD, no payment gateway needed
    if (method === 'cod') {
      await db('orders')
        .where({ id: orderId })
        .update({
          payment_method: 'cod',
          payment_status: 'pending',
          status: 'confirmed',
        });

      return res.json({
        method: 'cod',
        message: 'Order confirmed. Payment on delivery.',
      });
    }

    // Create Razorpay order
    if (!razorpay) {
      return res.status(500).json({ error: 'Payment gateway not configured' });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(order.total_amount * 100), // Convert to paise
      currency: 'INR',
      receipt: order.order_number,
      notes: {
        order_id: order.id,
        user_id: userId,
      },
    });

    // Store payment ID
    await db('orders')
      .where({ id: orderId })
      .update({
        payment_id: razorpayOrder.id,
        payment_method: method,
      });

    res.json({
      orderId: razorpayOrder.id,
      amount: order.total_amount,
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID,
      method,
      order: razorpayOrder,
    });
  } catch (error) {
    logger.error('Create payment error:', error);
    res.status(500).json({ error: 'Failed to create payment' });
  }
};

export const verifyPayment = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { orderId, paymentId, signature, razorpayOrderId } = req.body;

    const order = await db('orders')
      .where({ id: orderId, user_id: userId })
      .first();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Verify signature
    const text = `${razorpayOrderId}|${paymentId}`;
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(text)
      .digest('hex');

    if (generatedSignature !== signature) {
      return res.status(400).json({ error: 'Invalid payment signature' });
    }

    // Update order
    await db('orders')
      .where({ id: orderId })
      .update({
        payment_id: paymentId,
        payment_status: 'paid',
        status: 'confirmed',
        updated_at: new Date(),
      });

    // Award club cash (e.g., 2% of order value)
    const clubCashEarned = order.total_amount * 0.02;
    let clubCash = await db('club_cash').where({ user_id: userId }).first();

    if (!clubCash) {
      const [newClubCash] = await db('club_cash')
        .insert({
          user_id: userId,
          balance: clubCashEarned,
          earned: clubCashEarned,
        })
        .returning('*');
      clubCash = newClubCash;
    } else {
      await db('club_cash')
        .where({ user_id: userId })
        .increment('balance', clubCashEarned)
        .increment('earned', clubCashEarned);
    }

    await db('club_cash_transactions').insert({
      club_cash_id: clubCash.id,
      type: 'earned',
      amount: clubCashEarned,
      order_id: order.id,
      description: `Earned from order ${order.order_number}`,
    });

    res.json({
      success: true,
      message: 'Payment verified successfully',
      clubCashEarned,
    });
  } catch (error) {
    logger.error('Verify payment error:', error);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

export const handlePaymentWebhook = async (req: Request, res: Response) => {
  try {
    const signature = req.headers['x-razorpay-signature'] as string;
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      logger.warn('Webhook secret not configured');
      return res.status(500).json({ error: 'Webhook not configured' });
    }

    // Verify webhook signature
    const text = JSON.stringify(req.body);
    const generatedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(text)
      .digest('hex');

    if (generatedSignature !== signature) {
      logger.warn('Invalid webhook signature');
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const event = req.body.event;
    const payment = req.body.payload.payment?.entity;

    if (event === 'payment.captured' && payment) {
      const order = await db('orders')
        .where({ payment_id: payment.order_id })
        .first();

      if (order && order.payment_status !== 'paid') {
        await db('orders')
          .where({ id: order.id })
          .update({
            payment_id: payment.id,
            payment_status: 'paid',
            status: 'confirmed',
            updated_at: new Date(),
          });

        logger.info(`Payment captured for order ${order.order_number}`);
      }
    }

    res.json({ received: true });
  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

