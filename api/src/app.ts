import express from "express";
import gameRouter from "./routes/game.router";
import adminRouter from "./routes/admin.router";
import authenticationMiddleware from "./middlewares/authentication.middleware";
import { PORT } from "./constants";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();

app.use(cors({
	origin: "http://localhost:8081", // Allow requests from this origin
	methods: ["GET", "POST", "PUT", "DELETE"], // Specify allowed HTTP methods
	allowedHeaders: ["Content-Type", "Authorization"], // Specify allowed headers
}));

app.use("/", bodyParser.json());

// Route principale
app.get("/", (_req, res) => {
	res.redirect("/static/index.html");
});

// Middleware statique
app.use('/static', express.static('public'))

// Middleware d'authentification
app.use("/", authenticationMiddleware);
app.use("/game", gameRouter);
app.use("/admin", adminRouter);

// Middleware 404
app.use((_req, res) => {
	res.status(404).send("Page non trouvée");
});


// Démarrage du serveur
app.listen(PORT, () => {
	console.log(`Serveur démarré sur http://localhost:${PORT}`);
});


export default app;