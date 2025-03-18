import { NextFunction, Request, Response } from "express";
import { CAS_URL } from "../constants";
import { jwtDecode } from "jwt-decode";
import Role from "../models/roles.model";
import User from "../models/user.model";

interface JwtPayload {
	sub: string;
	species: string;
	// Add other JWT fields you expect
	exp?: number;
	iat?: number;
  }

const parseJwt = (jwt : string) : User  => ({
	login : jwtDecode<JwtPayload>(jwt).sub,
	role: Role[jwtDecode<JwtPayload>(jwt).species as keyof typeof Role]
})

const authenticationMiddleware = async (req : Request, res : Response, next : NextFunction) => {
	const token = req.headers.authorization?.slice(7);
	const origin = req.headers.origin ?? "";

	if (!token) {
		res.status(401).send("Token manquant");
		return;
	}

	const validationReq = await fetch(
		`${CAS_URL}/validate?` + new URLSearchParams({ jwt: token, origin }).toString()
	);

	if (validationReq.status !== 204) {
		res.status(401).send("Token révoqué par le CAS");
		return;
	}
	
	req.user = parseJwt(token);

	next();
}

export default authenticationMiddleware;