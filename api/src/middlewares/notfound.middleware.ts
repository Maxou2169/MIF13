import { NextFunction, Request, Response } from "express";

const notFoundMiddleware =  (_req : Request, _res : Response, next : NextFunction) => {
	next();
}

export default notFoundMiddleware;