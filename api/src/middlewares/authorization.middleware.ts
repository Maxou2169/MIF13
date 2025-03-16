// Une fonction qui prends une liste de rangs et retourne une fonction middleware qui filtre

import { NextFunction, Request, Response } from "express"
import Role from "../models/roles.model";


const authorizationMiddleware = (_roles : Role[]) => {
	// TODO Ethan
	return (_req : Request, _res : Response, next : NextFunction) => {
		next();
	}
}

export default authorizationMiddleware;