import { Router } from 'express';
import { searchProducts, getSuggestions } from '../controllers/search';

const router = Router();

router.get('/', searchProducts);
router.get('/suggestions', getSuggestions);

export default router;

