import { Request, Response } from "express"
import { Position, Vitrine, Personne } from "../models/georesource.model";
import GeoResourceDAO from "../dao/georesource.dao";
import Role from "../models/roles.model";
import zrrDao from "../dao/zrr.dao";
import UtilsPositionDAO from "../dao/utilsposition.dao";

const MAX_DISTANCE_METERS = 5;

const resourceDAO = new GeoResourceDAO();

// Mise a jour de la position d un joueur
export const handleSetPosJoueur = (req : Request, res : Response) => {
	const { resourceId } = req.params;
	const position: Position = req.body;

	if (!position || typeof position[0] !== "number" || typeof position[1] !== "number") {
		res.status(400).json({ error: "Invalid position object" });
		return;
	}

	const r = resourceDAO.getAllResources()

	const updated = resourceDAO.updatePosition(resourceId, position);
	if (!updated){
		res.status(404).json({ error: "GeoResource not found" });
		return;
	}

	res.status(204).send();
}

export const handleGetRessourcesGeoloc = (req: Request, res: Response) => {
	const userRole = req.user.role;
	const now = new Date();

	const resources = resourceDAO.getAllResources().filter(resource => {
		if (resource.role === Role.ADMIN) return false; // Exclure l'admin

		if (resource.role === Role.VITRINE) {
			return (resource as Vitrine).vitrineTTL > now; // Vérifie si la vitrine est encore active
		}

		// Afficher tous sauf les joueurs de l'espèce opposée
		return resource.role !== userRole;
	});

	res.status(200).json(resources);
};

// Traitement d une vitrine et capture d'un voleur
export const handleTraitementVitrine = (req : Request, res : Response) => {
	const { resourceId } = req.params;
	const { operationType } = req.body;

	console.log(resourceId)
	console.log(operationType)

	if (!operationType) {
		res.status(400).json({ error: "Invalid operation type" });
		return;
	}

	const resource = resourceDAO.getResource(resourceId);
	if (!resource) {
		res.status(404).json({ error: "GeoResource not found" });
		return;
	}
	else if (!resource?.position)
	{
		res.status(400).json({ error: "GeoResource position not found" });
		return;
	}

	const resourceUser = resourceDAO.getResource(req.user.login);
	console.log(resourceDAO.getAllResources())

	if (!resourceUser?.position) {
		res.status(400).json({ error: "User position not found" });
		return;
	}
	const distance = UtilsPositionDAO.getDistanceInMeters(resource.position, resourceUser.position);
	if (distance > MAX_DISTANCE_METERS) {
		res.status(403).json({ error: `User too far from resource (${distance.toFixed(2)}m)` });
		return
	}

	if (resource.role === Role.VITRINE) { // Cas Vitrine
		const vitrine = resource as Vitrine;
		if (vitrine.vitrineTTL <= new Date()) {
			res.status(400).json({ error: "Vitrine has expired" });
			return;
		}
		const newTTL = new Date(vitrine.vitrineTTL.getTime() - 1000 * 10);
        vitrine.vitrineTTL = newTTL;
		resourceDAO.updateResource(vitrine);
		/*(resourceUser as Personne).vitrinesTraitees++;
		resourceDAO.updateResource(resourceUser)*/
	}
	else if (resource.role === Role.VOLEUR) { // Cas Voleur
		if (resourceUser.role === Role.POLICIER) {
			const voleur = resource as Personne;
			voleur.position = undefined;
			resourceDAO.updateResource(voleur);
		}
		else
		{
			res.status(400).json({ error: "User is not a policeman" });
			return;
		}
	}
	else
	{
		res.status(400).json({ error: "GeoResource is not a vitrine or a thief" });
		return;
	}

	res.status(204).send();
}

// Récupération des limites de la ZRR
export const handleGetLimitesZRR = (_req : Request, res : Response) => {
	const zrrLimits: Position[] | null = zrrDao.getZRRLimits();

	if (!zrrLimits || zrrLimits.length !== 2) {
		res.status(404).json({ error: "No ZRR defined yet" });
		return;
	}

	res.status(200).json(zrrLimits);
}