import express from "express";
import { handleGetLimitesZRR, handleSendRessourcesGeoloc as handleGetRessourcesGeoloc, handleSetPosJoueur, handleTraitementVitrine } from "../controllers/game.controller";
import authorizationMiddleware from "../middlewares/authorization.middleware";
import Role from "../models/roles.model";


const router = express.Router();

router.get("/zrr", handleGetLimitesZRR);
router.get("/ressources-geoloc", handleGetRessourcesGeoloc);
router.post("/vitrine", handleTraitementVitrine);
router.post("/pos-joueur", handleSetPosJoueur);

router.use("/capture", authorizationMiddleware([Role.POLICIER]));
router.post("/capture", handleGetRessourcesGeoloc)


export default router;