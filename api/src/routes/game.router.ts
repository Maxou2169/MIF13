import express from "express";
import { handleGetLimitesZRR, handleGetRessourcesGeoloc, handleSetPosJoueur, handleTraitementVitrine, handleGetVoleur, handleCaptureVoleur } from "../controllers/game.controller";
import authorizationMiddleware from "middlewares/authorization.middleware";
import Role from "models/roles.model";

const router = express.Router();


router.get("/zrr", handleGetLimitesZRR);
router.get("/resources", handleGetRessourcesGeoloc);
router.post("/resources/:resourceId", handleTraitementVitrine);
router.put("/resources/:resourceId/position", handleSetPosJoueur);

router.use("/thieves", authorizationMiddleware([Role.POLICIER]));
router.get("/thieves", handleGetVoleur);
router.post("/thieves/:resourceId/capture", handleCaptureVoleur);


export default router;