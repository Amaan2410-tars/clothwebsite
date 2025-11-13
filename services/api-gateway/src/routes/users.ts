import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import {
  getProfile,
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getChildren,
  addChild,
  updateChild,
  deleteChild,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/users';

const router = Router();

router.use(authenticate);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/addresses', getAddresses);
router.post('/addresses', addAddress);
router.put('/addresses/:id', updateAddress);
router.delete('/addresses/:id', deleteAddress);
router.get('/children', getChildren);
router.post('/children', addChild);
router.put('/children/:id', updateChild);
router.delete('/children/:id', deleteChild);
router.get('/wishlist', getWishlist);
router.post('/wishlist', addToWishlist);
router.delete('/wishlist/:id', removeFromWishlist);

export default router;

