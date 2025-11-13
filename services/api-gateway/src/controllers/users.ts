import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../db';
import { createLogger } from '../utils/logger';
import { body, validationResult } from 'express-validator';

const logger = createLogger();

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const user = await db('users')
      .select('id', 'name', 'email', 'phone', 'preferences', 'created_at')
      .where({ id: userId })
      .first();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name, email, preferences } = req.body;

    const updates: any = { updated_at: new Date() };
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (preferences) updates.preferences = preferences;

    await db('users').where({ id: userId }).update(updates);

    res.json({ message: 'Profile updated' });
  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const getAddresses = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const addresses = await db('addresses')
      .where({ user_id: userId })
      .orderBy('is_default', 'desc')
      .orderBy('created_at', 'desc');

    res.json({ addresses });
  } catch (error) {
    logger.error('Get addresses error:', error);
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
};

export const addAddress = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const userId = req.user!.id;
    const { pincode, city, state, line1, line2, label, isDefault } = req.body;

    // If this is set as default, unset others
    if (isDefault) {
      await db('addresses')
        .where({ user_id: userId })
        .update({ is_default: false });
    }

    const [address] = await db('addresses')
      .insert({
        user_id: userId,
        pincode,
        city,
        state,
        line1,
        line2,
        label: label || 'Home',
        is_default: isDefault || false,
      })
      .returning('*');

    res.status(201).json({ address });
  } catch (error) {
    logger.error('Add address error:', error);
    res.status(500).json({ error: 'Failed to add address' });
  }
};

export const updateAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { pincode, city, state, line1, line2, label, isDefault } = req.body;

    const address = await db('addresses')
      .where({ id, user_id: userId })
      .first();

    if (!address) {
      return res.status(404).json({ error: 'Address not found' });
    }

    if (isDefault) {
      await db('addresses')
        .where({ user_id: userId })
        .update({ is_default: false });
    }

    const updates: any = { updated_at: new Date() };
    if (pincode) updates.pincode = pincode;
    if (city) updates.city = city;
    if (state) updates.state = state;
    if (line1) updates.line1 = line1;
    if (line2 !== undefined) updates.line2 = line2;
    if (label) updates.label = label;
    if (isDefault !== undefined) updates.is_default = isDefault;

    await db('addresses').where({ id }).update(updates);

    res.json({ message: 'Address updated' });
  } catch (error) {
    logger.error('Update address error:', error);
    res.status(500).json({ error: 'Failed to update address' });
  }
};

export const deleteAddress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const deleted = await db('addresses')
      .where({ id, user_id: userId })
      .delete();

    if (!deleted) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json({ message: 'Address deleted' });
  } catch (error) {
    logger.error('Delete address error:', error);
    res.status(500).json({ error: 'Failed to delete address' });
  }
};

export const getChildren = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const children = await db('children')
      .where({ user_id: userId })
      .orderBy('created_at', 'desc');

    res.json({ children });
  } catch (error) {
    logger.error('Get children error:', error);
    res.status(500).json({ error: 'Failed to fetch children' });
  }
};

export const addChild = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { name, dob, gender } = req.body;

    if (!name || !dob || !gender) {
      return res.status(400).json({ error: 'Name, DOB, and gender required' });
    }

    const [child] = await db('children')
      .insert({
        user_id: userId,
        name,
        dob,
        gender,
      })
      .returning('*');

    res.status(201).json({ child });
  } catch (error) {
    logger.error('Add child error:', error);
    res.status(500).json({ error: 'Failed to add child' });
  }
};

export const updateChild = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { name, dob, gender } = req.body;

    const child = await db('children')
      .where({ id, user_id: userId })
      .first();

    if (!child) {
      return res.status(404).json({ error: 'Child not found' });
    }

    const updates: any = { updated_at: new Date() };
    if (name) updates.name = name;
    if (dob) updates.dob = dob;
    if (gender) updates.gender = gender;

    await db('children').where({ id }).update(updates);

    res.json({ message: 'Child updated' });
  } catch (error) {
    logger.error('Update child error:', error);
    res.status(500).json({ error: 'Failed to update child' });
  }
};

export const deleteChild = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const deleted = await db('children')
      .where({ id, user_id: userId })
      .delete();

    if (!deleted) {
      return res.status(404).json({ error: 'Child not found' });
    }

    res.json({ message: 'Child deleted' });
  } catch (error) {
    logger.error('Delete child error:', error);
    res.status(500).json({ error: 'Failed to delete child' });
  }
};

export const getWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const wishlist = await db('wishlist')
      .select('wishlist.*', 'products.*', 'categories.name as category_name')
      .leftJoin('products', 'wishlist.product_id', 'products.id')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('wishlist.user_id', userId)
      .where('products.is_published', true)
      .orderBy('wishlist.created_at', 'desc');

    res.json({ wishlist });
  } catch (error) {
    logger.error('Get wishlist error:', error);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
};

export const addToWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ error: 'Product ID required' });
    }

    // Check if already in wishlist
    const existing = await db('wishlist')
      .where({ user_id: userId, product_id: productId })
      .first();

    if (existing) {
      return res.json({ message: 'Already in wishlist' });
    }

    await db('wishlist').insert({
      user_id: userId,
      product_id: productId,
    });

    res.status(201).json({ message: 'Added to wishlist' });
  } catch (error) {
    logger.error('Add to wishlist error:', error);
    res.status(500).json({ error: 'Failed to add to wishlist' });
  }
};

export const removeFromWishlist = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params; // product ID

    const deleted = await db('wishlist')
      .where({ user_id: userId, product_id: id })
      .delete();

    if (!deleted) {
      return res.status(404).json({ error: 'Item not in wishlist' });
    }

    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    logger.error('Remove from wishlist error:', error);
    res.status(500).json({ error: 'Failed to remove from wishlist' });
  }
};

