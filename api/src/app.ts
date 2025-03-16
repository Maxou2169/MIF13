import express from "express";
import gameRouter from "./routes/game.router";
import authenticationMiddleware from "./middlewares/authentication.middleware";

const app = express();
const PORT = 3376;
//const CAS_URL = "https://localhost:8433/users";

// Middleware statique
app.use('/static', express.static('public'))

// Middleware d'authentification
app.use("/", authenticationMiddleware);
app.use("/game", gameRouter);

// Route principale
app.get("/", async (_req, res): Promise<void> => {
	/*try {
		const token = req.headers.authorization?.slice(7);
		const origin = req.headers.origin ?? "";

		if (!token) {
			res.status(401).send("Token manquant");
			return;
		}

		const validationReq = await fetch(
			`${CAS_URL}/validate?` + new URLSearchParams({ jwt: token, origin }).toString()
		);

		if (validationReq.status === 204) {
			res.redirect("/static/index.html");
			return;
		}

		res.status(validationReq.status).send("Non autorisé");
	} catch (error) {
		console.error("Erreur serveur:", error);
		res.status(500).send("Erreur interne du serveur");
	}*/
	res.redirect("/static/index.html");
});

// Route de jeu
app.use("/game", gameRouter);


// Middleware 404
app.use((_req, res) => {
	res.status(404).send("Page non trouvée");
});

// Démarrage du serveur
app.listen(PORT, () => {
	console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
