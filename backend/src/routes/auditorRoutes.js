import express from 'express';
import { getAuditor, createAuditor, loginAuditor, getPendingBuildings, verifyBuilding } from '../controllers/auditorController.js';

const router = express.Router();

router.get('/', getAuditor);
router.post('/', createAuditor);
router.post('/login', loginAuditor);
router.put('/verify_building/:id', verifyBuilding);
router.get('/pending_buildings', getPendingBuildings);
//router.put('/:id', updateAuditor);

export default router;