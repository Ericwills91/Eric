import { Router } from 'express';
import { listTables, createTable, updateTable, deleteTable } from '../controllers/table.controller.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', auth(['admin', 'waiter']), listTables);
router.post('/', auth(['admin']), createTable);
router.put('/:id', auth(['admin']), updateTable);
router.delete('/:id', auth(['admin']), deleteTable);

export default router;
