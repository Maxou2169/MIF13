import * as L from "leaflet";

// Initialisation
function initListeners(mymap : L.Map) {
	console.log("TODO: add more event listeners...");

	document.getElementById("setZrrButton")?.addEventListener("click", () => {
		setZrr(null);
	});

	document.getElementById("sendZrrButton")?.addEventListener("click", () => {
		sendZrr();
	});

	document.getElementById("setTtlButton")?.addEventListener("click", () => {
		setTtl();
	});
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

function setZrr(bounds : any) { // TODO Change when we see the real call to this function
	console.log("TODO: update input values...");
}

// Requêtes asynchrones
function sendZrr() {
	console.log("TODO: send fetch request...");
}

function setTtl() {
	console.log("TODO: send fetch request...");
}

export default initListeners;