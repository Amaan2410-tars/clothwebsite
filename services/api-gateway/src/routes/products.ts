import { Router } from 'express';
import { getProducts, getProductById, getProductAvailability } from '../controllers/products';

const router = Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.get('/:id/availability', getProductAvailability);

export default router;

