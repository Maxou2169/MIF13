import { NextFunction, Request, Response } from "express";
import { CAS_URL } from "../constants";
import { jwtDecode } from "jwt-decode";
import Role from "../models/roles.model";
import User from "../models/user.model";
import UserDao from "../dao/user.dao";
import GeoResourceDAO from "../dao/georesource.dao";
import { Personne } from "../models/georesource.model";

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

const loadUser = (user : User) : User => {
	const uDao = new UserDao();
	const rDao =  GeoResourceDAO.getInstance();
	const storedUser = uDao.getUserById(user.login);
	if (storedUser === undefined) {
		uDao.createUser(user);
		if ([Role.POLICIER, Role.VOLEUR].includes(user.role))
			rDao.addResource({
				id: user.login,
				role: user.role,
				vitrinesTraitees: 0
			} as Personne)
		return user;
	}
	return storedUser;
}

const authenticationMiddleware = async (req : Request, res : Response, next : NextFunction) => {
	if (req.method === "OPTIONS") return next(); // Ne bloque pas les préflight

	const token = req.headers.authorization?.slice(7);
	//const origin = req.headers.origin ?? "";

	if (!token) {
		res.status(401).send("Token manquant");
		return;
	}

	const origin = req.headers.origin || "http://localhost";

  	const validationReq = await fetch(`${CAS_URL}/authenticate?` +
    	new URLSearchParams({ jwt: token, origin }));

	if (validationReq.status !== 204) {
		res.status(401).send("Token révoqué par le CAS");
		return;
	}
	
	req.user = loadUser(parseJwt(token));

	next();
}

export default authenticationMiddleware;