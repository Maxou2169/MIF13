// TODO Ethan

import { NextFunction, Request, Response } from "express";

const authenticationMiddleware = (req : Request, res : Response, next : NextFunction) => {
	next();
}

export default authenticationMiddleware;