import { Request, Response } from "express"
import { Position } from "../models/resource.model";
import ResourceDAO from "../dao/resource.dao";

const resourceDAO = new ResourceDAO();

export const handleSetPosJoueur = (req : Request, res : Response) => {
	const { resourceId } = req.params;
	const position: Position = req.body;

	console.log("position", position);
	console.log("typeposition", typeof position);

	if (!position || typeof position[0] !== "number" || typeof position[1] !== "number") {
		res.status(400).json({ error: "Invalid position object" });
		return;
	}

	const updated = resourceDAO.updatePosition(resourceId, position);
	if (!updated){
		res.status(404).json({ error: "Resource not found" });
		return;
	}

	res.status(204).send();
}

export const handleSendRessourcesGeoloc = (_req : Request, _res : Response) => {

}

export const handleTraitementVitrine = (_req : Request, _res : Response) => {

}

export const handleCaptureVoleur = (_req : Request, _res : Response) => {

}

export const handleGetLimitesZRR = (_req : Request, _res : Response) => {

}