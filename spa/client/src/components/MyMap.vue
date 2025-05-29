<template>
  <section>
    <h2>Carte</h2>
    <l-map :zoom="zoom" :center="center" :useGlobalLeaflet="false" style="height: 500px; width: 100%;">
      <l-tile-layer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        layer-type="base"
        name="OpenStreetMap"
      ></l-tile-layer>

      <!-- ZRR -->
      <l-rectangle
        v-if="zrrBoundsStore.zrrBounds"
        :bounds="zrrBoundsStore.zrrBounds"
        :fill="true"
        color="#35495d"
      ></l-rectangle>

      <!-- Joueur courant 
      <l-marker
        :latLng="localPlayerStore.localPlayer.position"
      >
        <LPopup>
          <div>
            {{ localPlayerStore.localPlayer.id }} - {{ localPlayerStore.localPlayer.vitrinesTraitees }} vitrines traitées
          </div>
        </LPopup>
      </l-marker>

    -->

      <!-- Personnes -->
      <l-marker 
        v-for="geoRessource in personnesWithPosition"
        :latLng="geoRessource.position"
      >
        <LPopup>
          <div>
            {{ geoRessource.id }} <br />
            {{ geoRessource.vitrinesTraitees }} vitrines traitées
          </div>
        </LPopup>
      </l-marker>


      <!-- Vitrines -->
      <l-marker 
        v-for="geoRessource in vitrinesWithSecondsTTL"
        :latLng="geoRessource.position"
      >
        <LPopup>
          <div> 
            {{ geoRessource.id }} <br />
            {{ geoRessource.ttlSec }} secondes restantes
          </div>
        </LPopup>
      </l-marker>

      <
    </l-map>
    <VitrineInfo
      v-if="vitrineProche"
      :vitrine="vitrineProche"
    />
    <div class="update-link"> <!-- Obv a link to somethign else must be an <a> -->
      <RouterLink to="/update-user">Mettre à jour mon profil</RouterLink>
    </div>
  </section>
</template>

<script lang="ts">
import "leaflet/dist/leaflet.css";
import { LMap, LTileLayer, LRectangle, LMarker, LPopup } from "@vue-leaflet/vue-leaflet";
import { useZRRStore } from "@/stores/zrrBounds";
import { isPersonne, isVitrine, type GeoResource, type Personne, type Position, type Vitrine } from "@/models/georesource.model";
import { useLocalPlayerStore, type NoNullOrUndefined } from "@/stores/localPlayer";
import { useGeoDataStore } from "@/stores/geoData";
import { calculateDistance } from "@/utils";

const DISTANCE_MAX_VITRINES = 50;

// Calculate center and zoom for a rectangle in Leaflet
// rectangle: [[north, west], [south, east]]
function getCenterAndZoom(
  rectangle: [[number, number], [number, number]],
  mapWidthPx = 800,
  mapHeightPx = 600
): { center: [number, number]; zoom: number } {

  // Center
  const north = rectangle[0][0];
  const west = rectangle[0][1];
  const south = rectangle[1][0];
  const east = rectangle[1][1];
  const center: [number, number] = [
    (north + south) / 2,
    (west + east) / 2,
  ];

  // Calculate bounds in lat/lng
  const latDiff = Math.abs(north - south);
  const lngDiff = Math.abs(east - west);

  // Approximate zoom calculation (Web Mercator, Leaflet)
  // See: https://wiki.openstreetmap.org/wiki/Zoom_levels
  // 256 is tile size, 360 is world width in degrees
  function getZoom(mapPx: number, deg: number) {
    return Math.log2((mapPx * 360) / (deg * 256));
  }

  const zoomLat = getZoom(mapHeightPx, latDiff);
  const zoomLng = getZoom(mapWidthPx, lngDiff);

  // Use the smaller zoom to fit both dimensions
  const zoom = Math.floor(Math.min(zoomLat, zoomLng));

  return { center, zoom };
}

const getLocalPlayerPosition = (prevPos : Position) : Position => { // TODO Passer à une récup par GPS
  const randomOffset = () => (Math.random() - 0.5) * 0.001;

  prevPos[0] += randomOffset();
  prevPos[1] += randomOffset();

  return prevPos;
};

let intervalId : number;

export default {
  components: {
    LMap, LTileLayer, LRectangle, LMarker, LPopup
  },
  data() {
    return {
      zrrBoundsStore: useZRRStore(),
      localPlayerStore: useLocalPlayerStore(),
      geoDataStore: useGeoDataStore(),
      isPersonne,
      isVitrine
    }
  },
  async created() {
    await this.zrrBoundsStore.fetchZRRBounds();
    intervalId = setInterval(() => {
      // Loop
      this.localPlayerStore.setPosition(getLocalPlayerPosition(this.localPlayerStore.localPlayer.position));
      this.geoDataStore.getFromAPI();
    }, 5000);
  },
  deactivated() {
      clearInterval(intervalId);
  },
  computed: {
    zoom() : number {
      if (this.zrrBoundsStore.zrrBounds)
        return getCenterAndZoom(this.zrrBoundsStore.zrrBounds).zoom;
      return 14;
    },
    center() : Position {
      if (this.zrrBoundsStore.zrrBounds)
        return getCenterAndZoom(this.zrrBoundsStore.zrrBounds).center;
      return [47.41322, -1.4];
    },
    personnesWithPosition() : NoNullOrUndefined<Personne>[] {
      return this.geoDataStore.geoRessources.filter(isPersonne).filter(p => p.position) as NoNullOrUndefined<Personne>[];
    },
    vitrinesWithSecondsTTL() : Array<Vitrine & { ttlSec: number }> {
      return this.geoDataStore.geoRessources.filter(isVitrine).map(v => ({...v, ttlSec: Math.round((new Date(v.vitrineTTL).getTime() - Date.now()) / 1000)}));
    },
    vitrineProche() : Vitrine & { ttlSec: number } {
      return this.vitrinesWithSecondsTTL
        .filter(isVitrine)
        .filter(v => calculateDistance(v.position, this.localPlayerStore.localPlayer.position) < DISTANCE_MAX_VITRINES)
        ?.[0]
    }
  }
}
/*
import { onMounted, ref, watch } from 'vue';
import { map, tileLayer, marker, rectangle, Rectangle, Map, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { SERVER_EXPRESS } from '@/constants';
import { calculateDistance } from '@/utils';
import VitrineInfo from './VitrineInfo.vue';
import { useRoute } from 'vue-router';

import { useZRRStore } from '@/stores/zrrBounds';
import { useGeoDataStore } from '@/stores/geoData';
import { useLocalPlayerStore } from '@/stores/localPlayer';
import type { Perimeter, Position } from '@/models/georesource.model';

let mymap: Map;
let localPlayerMarker: Marker;
let updateInterval: number;
const nearbyVitrine = ref<{ id: string; ttl: number } | null>(null); // TODO Switch to computed based on local player and

// Ajout ZRR
const { zrrBounds } = useZRRStore();
const { geoRessources } = useGeoDataStore();
const { localPlayer, setPosition } = useLocalPlayerStore();

console.log(geoRessources);
const route = useRoute();

const checkProximityToVitrines = () => {
  if (route.path !== '/map') return;

  geoRessources
    .filter((resource) => resource.role === 'VITRINE')
    .forEach((vitrine) => {
      const distance = calculateDistance(localPlayer.position as [number, number], vitrine.position as [number, number]);
      if (distance <= 5) {
        const ttl = Math.round((new Date((vitrine as any).vitrineTTL).getTime() - Date.now()) / 1000);
        if (ttl > 0) {
          nearbyVitrine.value = { id: vitrine.id, ttl };
          updateVitrineStatus(nearbyVitrine.value.id, 'operation')
        } else {
          nearbyVitrine.value = null; // TTL expiré
        }
      }
    });
  };

const updateVitrineStatus = async (vitrineId: string, operationType: string) => {
  try {
    const response = await fetch(`${SERVER_EXPRESS}/game/resources/${nearbyVitrine.value?.id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
      },
      body: JSON.stringify({ operationType })
    });

    if (response.ok) {
      console.log('Vitrine mise à jour')
    } else {
      const error = await response.json();
      console.error('Erreur lors du traitement de la vitrine:', error);
    }
  } catch (error) {
    console.error('Erreur réseau lors du traitement de la vitrine:', error);
  }
}

// Simulation mouvement joueur local
const getLocalPlayerPosition = () : Position => { // TODO Passer à une récup par GPS
  const randomOffset = () => (Math.random() - 0.5) * 0.001;

  const pos : [number, number] = [...localPlayer.position];
  pos[0] += randomOffset();
  pos[1] += randomOffset();

  return pos;
};

let rect : Rectangle;

const updateRectangle = (zrrBounds : Perimeter | null) => {
  if (!zrrBounds) return;
  if (rect)
    rect.remove();

  rect = rectangle(zrrBounds, { color: 'red', weight: 2 }).addTo(mymap).bindPopup('Zone à Risque Restreinte (ZRR)');
}

// Update zrrBounds or mymap if changed
watch(
  [() => zrrBounds.value, () => mymap],
  ([newBounds, newMap]: [Perimeter | null, Map | undefined]) => {
    console.log("Watch called!", newBounds, newMap);

    if (newBounds && newMap) {
      newMap.fitBounds(newBounds);
      updateRectangle(newBounds);
    }
  },
  { immediate: true }
);

onMounted(() => {
  const mapElement = document.getElementById('map');
  if (!mapElement) {
    console.error("L'élément #map n'a pas été trouvé.");
    return;
  }

  mymap = map(mapElement);

  tileLayer(
    'https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.jpg90?access_token=pk.eyJ1IjoieGFkZXMxMDExNCIsImEiOiJjbGZoZTFvbTYwM29sM3ByMGo3Z3Mya3dhIn0.df9VnZ0zo7sdcqGNbfrAzQ',
    {
      maxZoom: 22,
      minZoom: 1,
      attribution:
        'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors, ' +
        '<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, ' +
        'Imagery © <a href="https://www.mapbox.com/">Mapbox</a>',
      id: 'mapbox/streets-v11',
      tileSize: 512,
      zoomOffset: -1,
    }
  ).addTo(mymap);

  localPlayerMarker = marker(localPlayer.position as [number, number])
    .addTo(mymap)
    .bindPopup(`<strong>${localPlayer.id}</strong><br>Rôle : ${localPlayer.role}`)
    .openPopup();

  // Maj coordonnées joueur local
  updateInterval = setInterval(() => {
    const newPos = getLocalPlayerPosition();
    localPlayerMarker.setLatLng(newPos as [number, number]);
    setPosition(newPos);
    checkProximityToVitrines();
  }, 5000);

  const token = sessionStorage.getItem("JWT_TOKEN"); // TODO isoler dans une JWT util
  console.log(token)
  let loggedUserSpecies = '';
  if (token) {
    try {
      const decodedToken = JSON.parse(atob(token.split('.')[1]));
      loggedUserSpecies = decodedToken.species;
    } catch (error) {
      console.error('Erreur lors du décodage du token:', error);
    }
  }
  
  // Joueurs
  geoRessources
    .filter((item) => item.role === loggedUserSpecies)
    .forEach((player) => {
      marker(player.position as [number, number])
        .addTo(mymap)
        .bindPopup(`<strong>${player.id}</strong><br>Rôle : ${player.role}`);
    });

  // Vitrine
  geoRessources
  .filter((item) => item.role === 'VITRINE')
  .forEach((vitrine) => {
    const ttl = (vitrine as any).vitrineTTL;
    const ttlMessage = ttl && new Date(ttl) > new Date()
      ? `TTL restant : ${Math.round((new Date(ttl).getTime() - Date.now()) / 1000)} secondes`
      : 'Pillée/Fermée';

    marker(vitrine.position as [number, number])
      .addTo(mymap)
      .bindPopup(`<strong>${vitrine.id}</strong><br>${ttlMessage}`);
  });
});
*/
</script>

<style scoped>
#map {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0; /* Assurez-vous que la carte est en arrière-plan */
}

.update-link {
  position: absolute;
  bottom: 10px;
  left: 10px;
  z-index: 1000; /* Assurez-vous que le lien est au-dessus de la carte */
  background-color: rgba(255, 255, 255, 0.8);
  padding: 5px 10px;
  border-radius: 5px;
}

.update-link a {
  color: #007bff;
  text-decoration: none;
}

.update-link a:hover {
  text-decoration: underline;
}
</style>