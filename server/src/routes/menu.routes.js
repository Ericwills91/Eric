import { Router } from 'express';
import { listMenu, createMenuItem, updateMenuItem, deleteMenuItem } from '../controllers/menu.controller.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', listMenu);
router.post('/', auth(['admin']), createMenuItem);
router.put('/:id', auth(['admin']), updateMenuItem);
router.delete('/:id', auth(['admin']), deleteMenuItem);

export default router;
