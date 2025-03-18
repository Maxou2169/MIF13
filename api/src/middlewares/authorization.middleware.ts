// Une fonction qui prends une liste de rangs et retourne une fonction middleware qui filtre

import { NextFunction, Request, Response } from "express"
import Role from "../models/roles.model";

const authorizationMiddleware = (_roles : Role[]) => {
	return (req : Request, res : Response, next : NextFunction) => {
		if (!_roles.includes(req.user.role)) {
			res.status(403).send("Mauvais rôle pour accéder à la reqûete.");
			return;
		}
		next();
	}
}

export default authorizationMiddleware;