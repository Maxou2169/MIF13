// Une fonction qui prends une liste de rangs et retourne une fonction middleware qui filtre

import { NextFunction, Request, Response } from "express"
import Role from "../models/roles";


const authorizationMiddleware = (roles : Role[]) => {
	// TODO Ethan
	return (req : Request, res : Response, next : NextFunction) => {
		next();
	}
}

export default authorizationMiddleware;