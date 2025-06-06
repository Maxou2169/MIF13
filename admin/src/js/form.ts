import * as L from "leaflet";
import { API_URL } from "./constants"

// Initialisation
function initListeners(mymap : L.Map) {

	document.getElementById("setZrrButton")?.addEventListener("click", () => {
		setZrr(mymap);
	});

	document.getElementById("sendZrrButton")?.addEventListener("click", () => {
		sendZrr();
	});

	document.getElementById("setTtlButton")?.addEventListener("click", () => {
		setTtl();
	});

	// Récupérer les ressources toutes les 5 secondes
	setInterval(() => fetchAndDisplayResources(mymap), 5000);
}

function updateField(fieldName : string) : ((val : number) => void) {
	return (val : number) => {
		const elt = document.getElementById(fieldName);
		if (elt === null) {
			console.error(`Champ ${fieldName} n'existe pas`);
			return;
		}
		(elt as HTMLInputElement).value = val.toString();
	}
}

// MàJ des inputs du formulaire
export const updateLatValue = updateField("lat");
export const updateLonValue = updateField("lon");
export const updateZoomValue = updateField("zoom")

let currentZrrBounds: L.LatLngBounds | null = null;
let zrrRectangle: L.Rectangle | null = null;
let resourceMarkers: L.Marker[] = []; // Stocker les marqueurs des ressources

function setZrr(map: L.Map) {

	let lat1 = parseFloat((document.getElementById("lat1") as HTMLInputElement).value);
	let lon1 = parseFloat((document.getElementById("lon1") as HTMLInputElement).value);
	let lat2 = parseFloat((document.getElementById("lat2") as HTMLInputElement).value);
	let lon2 = parseFloat((document.getElementById("lon2") as HTMLInputElement).value);

	if ([lat1, lon1, lat2, lon2].some(isNaN)) {
		const bounds = map.getBounds();
        const northEast = bounds.getNorthEast();
        const southWest = bounds.getSouthWest();

        lat1 = northEast.lat;
        lon1 = northEast.lng;
        lat2 = southWest.lat;
        lon2 = southWest.lng;
	}

	// Supprimer l'ancien rectangle
	if (zrrRectangle) {
		map.removeLayer(zrrRectangle);
	}

	// Créer les deux coins
	const corner1 = L.latLng(lat1, lon1);
	const corner2 = L.latLng(lat2, lon2);

	// Créer le nouveau rectangle
	currentZrrBounds = L.latLngBounds(corner1, corner2);
	zrrRectangle = L.rectangle(currentZrrBounds, {
		color: "#FF0000",
		weight: 2,
		fillOpacity: 0.2,
	}).addTo(map);

	console.log("ZRR dessinée à partir des inputs :", currentZrrBounds);
}

// Requêtes asynchrones
async function sendZrr() {
	if (!currentZrrBounds) {
		alert("Veuillez d'abord définir la ZRR avec le bouton 'Set'.");
		return;
	}

	const northEast = currentZrrBounds.getNorthEast();
	const southWest = currentZrrBounds.getSouthWest();

	const perimeter = [
		[northEast.lat, northEast.lng ],
		[southWest.lat, southWest.lng ],
	];

	console.log("Envoi de la ZRR :", perimeter);

	const token = sessionStorage.getItem("JWT_TOKEN");

	console.log("Token JWT :", token);

	const req = await fetch(API_URL + "/admin/init-perimetre", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify(perimeter),
	})
		.then((res) => {
			if (!res.ok) throw new Error("Erreur du serveur");
			return res.json();
		})
		.then((data) => {
			console.log("Réponse du serveur :", data);
			alert("ZRR envoyée avec succès !");
		})
		.catch((err) => {
			console.error("Erreur lors de l’envoi de la ZRR :", err);
			alert("Échec de l'envoi de la ZRR.");
		});
}

function setTtl() {
	const ttlInput = document.getElementById("ttl") as HTMLInputElement;
	const ttl = parseInt(ttlInput.value, 10);

	if (isNaN(ttl) || ttl <= 0) {
		alert("Veuillez entrer une durée valide en minutes.");
		return;
	}

	const token = sessionStorage.getItem("JWT_TOKEN");

	const req = fetch(API_URL + "/admin/set-ttl-initial", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`,
		},
		body: JSON.stringify({ ttl }),
	})
		.then((res) => {
			if (!res.ok) throw new Error("Erreur du serveur");
			return res.json();
		})
		.then((data) => {
			console.log("Réponse du serveur :", data);
			alert("TTL mis à jour avec succès !");
		})
		.catch((err) => {
			console.error("Erreur lors de la mise à jour du TTL :", err);
			alert("Échec de la mise à jour du TTL.");
		});
}

function fetchAndDisplayResources(map: L.Map) {
	const token = sessionStorage.getItem("JWT_TOKEN");

	if (!token) {
		console.error("Token JWT manquant. Impossible de récupérer les ressources.");
		return;
	}

	fetch(API_URL + "/game/resources", {
		method: "GET",
		headers: {
			"Authorization": `Bearer ${token}`,
		},
	})
		.then((res) => {
			if (!res.ok) throw new Error("Erreur lors de la récupération des ressources");
			return res.json();
		})
		.then((resources) => {
			// Supprimer les anciens marqueurs
			resourceMarkers.forEach((marker) => map.removeLayer(marker));
			resourceMarkers = [];

			// Ajouter les nouveaux marqueurs
			resources.forEach((resource: { id: string; position: [number, number]; role: string }) => {
				if (resource.position) {
					const marker = L.marker(resource.position, {
						title: `${resource.role} (${resource.id})`,
					}).addTo(map);
					resourceMarkers.push(marker);
				}
			});
			console.log("Ressources mises à jour :", resources);
		})
		.catch((err) => {
			console.error("Erreur lors de la récupération des ressources :", err);
		});
}

export default initListeners;