import express from 'express';
import { getAuditor, createAuditor, loginAuditor } from '../controllers/auditorController.js';

const router = express.Router();

router.get('/', getAuditor);
router.post('/', createAuditor);
router.post('/login', loginAuditor);
//router.put('/:id', updateAuditor);

export default router;