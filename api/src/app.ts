import express from "express";
import gameRouter from "./routes/game.router";
import authenticationMiddleware from "./middlewares/authentication.middleware";
import { PORT } from "./constants";

const app = express();

// Middleware statique
app.use('/static', express.static('public'))

// Middleware d'authentification
app.use("/", authenticationMiddleware);
app.use("/game", gameRouter);

// Route principale
app.get("/", (_req, res) => {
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
