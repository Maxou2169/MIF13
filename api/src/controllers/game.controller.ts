import { Request, Response } from "express"
import { Position, Vitrine, Personne, isPosition } from "../models/georesource.model";
import GeoResourceDAO from "../dao/georesource.dao";
import Role from "../models/roles.model";
import ConfigProvider from "../dao/config.dao";
import UtilsPositionDAO from "../dao/utilsposition.dao";

const MAX_DISTANCE_METERS = 3000;

const resourceDAO = GeoResourceDAO.getInstance();
const confProvider = ConfigProvider.getInstance();

// Mise a jour de la position d un joueur
export const handleSetPosJoueur = (req : Request, res : Response) => {
	const { resourceId } = req.params;
	const position = req.body;
	console.log(`Updating position for resource ${resourceId}:`, position);

	if (!isPosition(position)) {
		res.status(400).json({ error: "Invalid position object" });
		return;
	}

	const resource = resourceDAO.getResource(resourceId);
	if (resource && resource.role === Role.VOLEUR && (resource as Personne).capture === true) {
		console.log("Voleur capturé, position non modifiable");
		res.status(410).json({ error: "You are captured and cannot change your position." });
		return;
	}

	const updated = resourceDAO.updatePosition(resourceId, position);
	if (!updated){
		res.status(404).json({ error: "GeoResource not found" });
		return;
	}

	console.log(`Position updated for resource ${resourceId}:`, position);

	res.status(204).json(resourceDAO.getResource(resourceId));
}

export const handleGetRessourcesGeoloc = (req: Request, res: Response) => {
	const userRole = req.user.role;
	const now = new Date();

	const resources = resourceDAO.getAllResources().filter(resource => {
		if (resource.id === req.user.login) return true; // On retourne à l'utilisateur sa position

		if (resource.role === Role.ADMIN) return false; // Exclure l'admin
		if (!resource.position) return false; // Exclure les ressources sans position
		if (resource.role === Role.VOLEUR || resource.role === Role.POLICIER) {
			if(resource.role === Role.VOLEUR )
			{
				if ((resource as Personne).capture === true) return false; // Exclure les voleurs capturés
			}
			return resource.role === userRole; // Exclure les joueurs de l'espèce opposée
		}
		if (resource.role === Role.VITRINE) {
			return (resource as Vitrine).vitrineTTL > now; // Vérifie si la vitrine est encore active
		}

		return resource.role === userRole;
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
		res.status(400).json({ error: "No operation has been provided in the body of the request" });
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
	} else if (resource.role === Role.VOLEUR) { // Cas Voleur
		if (resourceUser.role === Role.POLICIER) {
			const voleur = resource as Personne;
			voleur.position = undefined;
			resourceDAO.updateResource(voleur);
		} else {
			res.status(400).json({ error: "User is not a policeman" });
			return;
		}
	} else {
		res.status(400).json({ error: "GeoResource is not a vitrine or a thief" });
		return;
	}

	res.status(204).send();
}

// Récupération des limites de la ZRR
export const handleGetLimitesZRR = (_req : Request, res : Response) => {

	const zrrLimits: Position[] | null = confProvider.getZRRLimits();


	if (!zrrLimits || zrrLimits.length !== 2) {
		res.status(404).json({ error: "No ZRR defined yet" });
		return;
	}

	res.status(200).json(zrrLimits);
}

export const handleGetVoleur = (req: Request, res: Response) => {
	const user = resourceDAO.getResource(req.user.login);

	if (!user?.position) {
		res.status(400).json({ error: "User position not found" });
		return;
	}

	if (user.role === Role.POLICIER) {
		const voleurs = resourceDAO.getAllResources().filter(resource => {
			if (resource.role === Role.VOLEUR) {
				if (user.position && resource.position && (resource as Personne).capture !== true) {
					const distance = UtilsPositionDAO.getDistanceInMeters(user.position, resource.position);
					return distance <= MAX_DISTANCE_METERS;
				}
				return false;
			}
			return false;
		});

		res.status(200).json(voleurs);
		return;
	}

	res.status(403).json({ error: "User is not a policeman" });
};

export const handleCaptureVoleur = (req: Request, res: Response) => {
	const { resourceId } = req.params;

	const resource = resourceDAO.getResource(resourceId);
	if (!resource) {
		res.status(404).json({ error: "Voleur not found" });
		return;
	}

	if (resource.role !== Role.VOLEUR) {
		res.status(400).json({ error: "Resource is not a thief" });
		return;
	}

	const voleur = resource as Personne;
	if(voleur.position !== undefined) {
		voleur.capture = true;
    	resourceDAO.updateResource(voleur);
	}

	res.status(200).json({ message: "Voleur capturé avec succès", voleur });
};
  