import { NextFunction, Request, Response } from "express";

const notFoundMiddleware =  (req : Request, res : Response, next : NextFunction) => {
	next();
}

export default notFoundMiddleware;