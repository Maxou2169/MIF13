import { Router } from 'express';
import * as adminController from '../controllers/admin.controller';
import authorizationMiddleware from '../middlewares/authorization.middleware';
import Role from '../models/roles.model';

const router = Router();
router.use(authorizationMiddleware([Role.ADMIN]))

router.post('/init-perimetre', adminController.handleInitPerimetre);
router.post('/set-ttl-initial', adminController.handleSetTTLInitial);
router.post('/set-espece-player/:playerId', adminController.handleSetEspecePlayer);
router.post('/apparition-vitrine', adminController.handleApparitionVitrine);

export default router;