import express from "express";
import { handleGetLimitesZRR, handleSendRessourcesGeoloc as handleGetRessourcesGeoloc, handleSetPosJoueur, handleTraitementVitrine } from "../controllers/game.controller";

const router = express.Router();

router.get("/zrr", handleGetLimitesZRR);
router.get("/resources", handleGetRessourcesGeoloc);
router.post("/resources/:resourceId", handleTraitementVitrine);
router.put("/resources/:resourceId/position", handleSetPosJoueur);


export default router;