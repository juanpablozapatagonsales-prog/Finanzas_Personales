
import { Router } from 'express';

import {
  createTransaction,
  getTransactions,
  updateTransaction,
  deleteTransaction
} from './transactions.controller.js';

import { verifyToken } from '../auth/auth.middleware.js';

const router = Router();

router.use(verifyToken);

router.post('/', createTransaction);
router.get('/', getTransactions);
router.put('/:id', updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;
