import express from "express";
import {jwtDecode} from "jwt-decode";
import gameRouter from "./controllers/game.router";
import authenticationMiddleware from "./middlewares/authentication.middleware";

const app = express()

const PORT = 3376

const CAS_URL = "https://localhost:8433/users"


app.use("/", authenticationMiddleware);
app.use("/game", gameRouter);

app.get('/', async (req, res) => {
	const token = req.headers.authorization?.slice(7) ?? "";
	const origin = req.headers.origin ?? "";

	const validationReq = await fetch(`${CAS_URL}/validate` + new URLSearchParams({
		jwt: token,
		origin
	}))

	res.status(validationReq.status === 204 ? 200 : validationReq.status);
  
	if (validationReq.status === 204)
		res.send(`Bonjour ${jwtDecode(token).sub}`)
})

app.listen(PORT, () => {
	console.log(`Example app listening on port ${PORT}`)
})