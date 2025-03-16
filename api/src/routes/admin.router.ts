import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';

const router = Router();

router.post('/init-perimetre', adminController.handleInitPerimetre);
router.post('/set-ttl-initial', adminController.handleSetTTLInitial);
router.post('/set-espece-player', adminController.handleSetEspecePlayer);
router.post('/apparition-vitrine', adminController.handleApparitionVitrine);

export default router;