// TODO Ethan

import { NextFunction, Request, Response } from "express";

const authenticationMiddleware = (_req : Request, _res : Response, next : NextFunction) => {
	next();
}

export default authenticationMiddleware;