import { Router } from 'express';
import { login, register } from '../controllers/authController';
import { auth } from '../middleware/auth';

const router = Router();

// Only admins can register staff accounts
router.post('/register', auth(['admin']), register);
router.post('/login', login);

export default router;
