import * as L from "leaflet";
import { API_URL } from "./constants"

let mymap: L.Map;
let isUpdating = false; // Flag pour éviter les boucles infinies

let currentZrrBounds: L.LatLngBounds | null = null;
let zrrRectangle: L.Rectangle | null = null;

export default function initMap(): L.Map {
    const latInput = document.getElementById("lat") as HTMLInputElement;
    const lngInput = document.getElementById("lon") as HTMLInputElement;
    const zoomInput = document.getElementById("zoom") as HTMLInputElement;

    // Vérification que les éléments existent dans le DOM
    if (!latInput || !lngInput || !zoomInput) {
        console.error("Un ou plusieurs éléments (lat, lon, zoom) sont manquants dans le DOM."); // Si les éléments sont manquants, on arrête l'initialisation
    }

    const lat = parseFloat(latInput.value);
    const lng = parseFloat(lngInput.value);
    const zoom = parseInt(zoomInput.value);

    mymap = L.map("map", {
        center: [lat, lng],
        zoom: zoom,
    });

    // Tile layer
    L.tileLayer(
        "https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.jpg90?access_token=pk.eyJ1IjoieGFkZXMxMDExNCIsImEiOiJjbGZoZTFvbTYwM29sM3ByMGo3Z3Mya3dhIn0.df9VnZ0zo7sdcqGNbfrAzQ",
        {
            maxZoom: 21,
            minZoom: 1,
            attribution:
                'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors, ' +
                '<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, ' +
                'Imagery © <a href="https://www.mapbox.com/">Mapbox</a>',
            id: "mapbox/streets-v11",
            tileSize: 512,
            zoomOffset: -1,
        }
    ).addTo(mymap);

    // Marqueur fixe
    L.marker([45.78207, 4.86559])
        .addTo(mymap)
        .bindPopup("Entrée du bâtiment<br>Nautibus.")
        .openPopup();

    // Clic sur la carte → mise à jour des champs
    mymap.on("click", (e) => {
        updateMap([e.latlng.lat, e.latlng.lng], mymap.getZoom());

        const lat = e.latlng.lat;
        const lng = e.latlng.lng;
    
        // Ajouter un marqueur pour la vitrine
        const vitrineMarker = L.marker([lat, lng]).addTo(mymap);
        vitrineMarker.bindPopup(`Vitrine ajoutée à [${lat.toFixed(5)}, ${lng.toFixed(5)}]`).openPopup();

        sendVitrines(lat, lng);
    });

    // Clic ou déplacement de la carte → mise à jour du formulaire
    mymap.on("moveend", () => {
        if (!isUpdating) {
            const newCenter = mymap.getCenter();
            const newZoom = mymap.getZoom();
            isUpdating = true;
            updateMap([newCenter.lat, newCenter.lng], newZoom);
            isUpdating = false;
        }
    });

    return mymap;
}

// Mise à jour de la carte (et empêche le rechargement du formulaire)
export function updateMap(latlng: L.LatLngExpression, zoom: number): boolean {
    let lat: number, lng: number;

    if (Array.isArray(latlng)) {
        lat = latlng[0];
        lng = latlng[1];
    } 
    else if (latlng instanceof L.LatLng) {
        lat = latlng.lat;
        lng = latlng.lng;
    } 
    else {
        console.error("Le type de latlng n'est pas valide.");
        return false;
	}
    isUpdating = true;
    mymap.setView([lat, lng], zoom);

	isUpdating = true; 

	// Mise à jour des champs lat, lon et zoom
	const latInput = document.getElementById("lat") as HTMLInputElement;
	const lngInput = document.getElementById("lon") as HTMLInputElement;
	const zoomInput = document.getElementById("zoom") as HTMLInputElement;

	latInput.value = lat.toFixed(5);
	lngInput.value = lng.toFixed(5);
	zoomInput.value = zoom.toString();

	isUpdating = false;

	return true;
}

export async function sendVitrines(lat: number, lng: number)
{
    const token = sessionStorage.getItem("JWT_TOKEN");
    try {
        const req = await fetch(`${API_URL}/admin/apparition-vitrine`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify([lat, lng]),
        });
        if (req.ok) {
            alert('Vitrines envoyées avec succès');
        } else {
            alert('Erreur lors de l\'envoi des vitrines');
        }
    } catch (error) {
        console.error('Erreur réseau lors de l\'envoi des vitrines :', error);
    }
}

