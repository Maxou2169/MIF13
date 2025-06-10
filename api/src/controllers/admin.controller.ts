import { Request, Response } from "express"
import { isPerimeter, isPosition, Vitrine } from "../models/georesource.model"
import Role from "../models/roles.model"
import GeoResourceDAO from "../dao/georesource.dao"
import { hash, randomInt } from "node:crypto"
import UserDao from "../dao/user.dao"
import { isSetRole } from "../dto/setRole.dto"
import { isSetTTL } from "../dto/setTTL.dto"
import ConfigProvider from "../dao/config.dao"

export const handleInitPerimetre = (req : Request, res : Response) => {
	const perimeterToSet = req.body;
    
	if (!isPerimeter(perimeterToSet)) {
		res.status(400).send("Mauvais pérmiètre ou DTO founi.");
		return;
	}

	const confProvider = ConfigProvider.getInstance();
	confProvider.update({perimeter: perimeterToSet})
    
	res.status(200).json({ message: "Perimètre enregistré" });
}

export const handleSetTTLInitial = (req : Request, res : Response) => {
	const ttlToSet = req.body;
    
	if (!isSetTTL(ttlToSet)) {
		res.status(400).send("Mauvais TTL ou DTO founi.");
		return;
	}

	const confProvider = ConfigProvider.getInstance();
	confProvider.update({initialTTL: ttlToSet.ttl})
    
	res.status(200).json({ message: "TTL enregistré" });
}

export const handleSetEspecePlayer = (req : Request, res : Response) => {
	const playerId = req.params.playerId;

	if (!playerId) {
		res.status(400).send("Pas de nom d'utilisateur fourni.");
		return;
	}

	const roleToSet = req.body;
	if (!isSetRole(roleToSet)) {
		res.status(400).send("Mauvais rôle ou DTO founi.");
		return;
	}

	const userDao = new UserDao();
	userDao.updateUser(req.user.login, {role: roleToSet.role})
    
	res.sendStatus(200);
}

/**
 * Takes a position in the body and returns the created Vitrine at this position
 */
export const handleApparitionVitrine= (req : Request, res : Response) => {
	const posVitrine = req.body;

	if (!isPosition(posVitrine)) {
		res.status(400).send("Position is not correct");
		return;
	}
    
	const resDao = GeoResourceDAO.getInstance();

	let id; // generation d'un id aléatoire pour la vitrine
	do {
		id = "vitrine-" + hash("sha256", randomInt(100000000).toString(), "hex").slice(0,10);
	} while (resDao.getResource(id) !== undefined);

	const confProvider = ConfigProvider.getInstance();

	const vitrine : Vitrine = {
		id,
		position: posVitrine,
		role: Role.VITRINE,
		vitrineTTL: confProvider.get().initialTTL
	}

	resDao.addResource(vitrine);
	res.status(200).json(vitrine);
}