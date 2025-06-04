<template>
  <section>
    <h2>Carte</h2>
    <l-map id="map":zoom="zoom" :center="center" :useGlobalLeaflet="false" 
    @mousedown="onMapMouseDown"
    @mouseup="onMapMouseUp"
    @longpress="onMapLongPress">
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
      <CustomMapMarker 
        v-for="geoRessource in personnesWithPosition"
        :personne="geoRessource"
      >
      </CustomMapMarker>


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

    </l-map>
    <VitrineInfo
      v-if="vitrineProche"
      :vitrine="vitrineProche"
    />
    <div v-if="captureMessage" class="capture-message">
      {{ captureMessage }}
    </div>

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
import CustomMapMarker from "./CustomMapMarker.vue";
import VitrineInfo from "./VitrineInfo.vue";

const DISTANCE_MAX_VITRINES = 150;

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


let watchId: number;
let voleurInterval: number;
let wakeLock: WakeLockSentinel | null = null;

async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      console.log('Wake lock activé');
      wakeLock.addEventListener('release', () => {
        console.log('Wake lock libéré automatiquement');
        wakeLock = null;
      });
    }
  } catch (err) {
    console.error('Erreur lors de la demande de wake lock :', err);
  }
}

async function releaseWakeLock() {
  if (wakeLock !== null) {
    try {
      await wakeLock.release();
      wakeLock = null;
      console.log('Wake lock libéré manuellement');
    } catch (err) {
      console.error('Erreur lors de la libération du wake lock :', err);
    }
  }
}


export default {
  components: {
    LMap, LTileLayer, LRectangle, LMarker, LPopup, CustomMapMarker, VitrineInfo
  },
  data() {
    return {
      zrrBoundsStore: useZRRStore(),
      localPlayerStore: useLocalPlayerStore(),
      geoDataStore: useGeoDataStore(),
      isPersonne,
      isVitrine,
      longPressTimeout: null as ReturnType<typeof setTimeout> | null,
      captureMessage: "" as string,
    }
  },
  async created() {
    await this.zrrBoundsStore.fetchZRRBounds();

    let lastPosition: Position | null = null;

    watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const newPosition: Position = [pos.coords.latitude, pos.coords.longitude];
        if (
          !lastPosition ||
          newPosition[0] !== lastPosition[0] ||
          newPosition[1] !== lastPosition[1]
        ) {
          const pos = await this.localPlayerStore.setPosition(newPosition);
          if (!pos) {
            console.error("La promesse a échoué ou retourné une valeur fausse.");
            this.$router.push('/capture');
            return;
          }
          await this.geoDataStore.getFromAPI();
          const capturedVoleur = await this.geoDataStore.getVoleur();
          if(capturedVoleur)
        {
          if (navigator.vibrate) {
            navigator.vibrate(200);
          }
          if(this.localPlayerStore.localPlayer.role === 'POLICIER')
          {
            this.captureMessage = `Voleur(s) capturé(s) : ${this.geoDataStore.capturedThievesList.join(', ')}`;
          setTimeout(() => {
              this.captureMessage = "";
          }, 5000);
          }
        }
          lastPosition = newPosition;
        }
        await requestWakeLock();
      },
      (err) => {
        console.warn("Erreur géoloc :", err);
      },
      {
        enableHighAccuracy: true,
        timeout: 100000,
        maximumAge: 0
      }
    );

    voleurInterval = setInterval(async () => {
      const capturedVoleur = await this.geoDataStore.getVoleur();
      if (capturedVoleur) {
        if (navigator.vibrate) {
            navigator.vibrate(200);
        }
        if(this.localPlayerStore.localPlayer.role === 'POLICIER')
          {
            this.captureMessage = `Voleur(s) capturé(s) : ${this.geoDataStore.capturedThievesList.join(', ')}`;
          setTimeout(() => {
              this.captureMessage = "";
          }, 5000);
        }
      }
    }, 5000);

  },

  beforeUnmount() {
    if (watchId !== undefined) {
      navigator.geolocation.clearWatch(watchId);
    }
    if (voleurInterval !== undefined) {
      clearInterval(voleurInterval);
    }
    releaseWakeLock();
  },

  deactivated() {
    if (watchId !== undefined) {
      navigator.geolocation.clearWatch(watchId);
    }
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
  },
  methods: {
  onMapMouseDown(e: any) {
    this.longPressTimeout = setTimeout(() => {
      this.onMapLongPress(e);
    }, 1000);
  },
  onMapMouseUp(e: any) {
    if (this.longPressTimeout) {
      clearTimeout(this.longPressTimeout);
      this.longPressTimeout = null;
    }
  },
  async onMapLongPress(e: any) {
    const latlng = e.latlng;

    const rawPos = this.localPlayerStore.localPlayer.position;

    this.localPlayerStore.calibrateOffset(rawPos, [latlng.lat, latlng.lng]);

    const pos = await this.localPlayerStore.setPosition([latlng.lat, latlng.lng]);
    if (!pos) {
      console.error("La promesse a échoué ou retourné une valeur fausse.");
      this.$router.push('/capture');
      return;
    }
    this.geoDataStore.getVoleur();

    alert(`Calibration GPS faite (lat,long) : ${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`);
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
  z-index: 0;
}

.update-link {
  position: absolute;
  bottom: 10px;
  left: 10px;
  z-index: 1000;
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

.capture-message {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #38b000;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.3);
  z-index: 1000;
  font-weight: bold;
}


</style>