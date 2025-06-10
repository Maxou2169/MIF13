import express from "express";
import authorizationMiddleware from '../middlewares/authorization.middleware';
import Role from '../models/roles.model';
import { handleGetLimitesZRR, handleGetRessourcesGeoloc, handleSetPosJoueur, handleTraitementVitrine, handleGetVoleur, handleCaptureVoleur } from "../controllers/game.controller";

const router = express.Router();
router.use(authorizationMiddleware([Role.POLICIER, Role.VOLEUR, Role.ADMIN]));
router.get("/zrr", handleGetLimitesZRR);
router.get("/resources", handleGetRessourcesGeoloc);
router.post("/resources/:resourceId", handleTraitementVitrine);
router.put("/resources/:resourceId/position", handleSetPosJoueur);
router.get("/thieves", handleGetVoleur);
router.post("/thieves/:resourceId/capture", handleCaptureVoleur);


export default router;