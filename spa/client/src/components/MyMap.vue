<template>
  <section>
    <h2>Carte</h2>
    <l-map v-if="zrrBoundsStore.zrrBounds" id="map":zoom="zoom" :center="center" :useGlobalLeaflet="false" 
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

const DISTANCE_MAX_VITRINES = 100;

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

class NotificationHandler {
  static beenCaptured() {
    const notifTitle = "Vous avez été capturé!";
    const notifBody = `Comme Denis le dirait : "l'aventure s'arrête là pour vous"`;
    this.send(notifTitle, notifBody);
  }

  static hasCaptured(cv : Personne) {
    const notifTitle = "Voleur capturé!";
    const notifBody = `Voleur ${cv.id} capturé après avoir touché ${cv.vitrinesTraitees} vitrines.`;

    this.send(notifTitle, notifBody)

  }

  static send(title : string, text : string) {
    if (Notification.permission == "denied" || Notification.permission == "granted") {
      this.requestPermission();
    }
    const options = {
      body: text,
    };
    new Notification(title, options);
  }

  static requestPermission() {
    Notification.requestPermission().then((result) => {
      if (result === "denied" || result === "default") {
        this.requestPermission();
      }
    });

    this.requestPermission();
  }
}

let watchId: number;
let voleurInterval: number;
let wakeLock: WakeLockSentinel | null = null;
let apiInterval: number;

let intervalId : number;
let ttlIntervalId : number;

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
        now: Date.now() // Add this to trigger reactivity
      }
    },
    async created() {
      NotificationHandler.requestPermission();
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
          console.log("Nouvelle position GPS :", newPosition);
          const pos = await this.localPlayerStore.setPosition(newPosition);
          if (!pos) {
            console.error("La promesse de définition de la position a échoué ou retourné une valeur fausse. On considère que vous vous êtes fait attraper.");
            NotificationHandler.beenCaptured();
            this.$router.push('/capture');
            return;
          }
          await this.geoDataStore.getFromAPI();
          const capturedVoleur = await this.geoDataStore.getVoleur();
          if(capturedVoleur)
          {
            NotificationHandler.hasCaptured(capturedVoleur)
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
      
      apiInterval = setInterval(async () => {
        await this.geoDataStore.getFromAPI();
      }, 5000);
      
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
      
      // Add a new interval for TTL updates
      ttlIntervalId = setInterval(() => {
        this.now = Date.now(); // Update timestamp to trigger computed property
      }, 1000);
      
    },
    
    beforeUnmount() {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
      if (voleurInterval !== undefined) {
        clearInterval(voleurInterval);
      }
      if (apiInterval !== undefined) {
        clearInterval(apiInterval);
      }
      releaseWakeLock();
    },
    
    deactivated() {
      if (watchId !== undefined) {
        navigator.geolocation.clearWatch(watchId);
      }
      clearInterval(ttlIntervalId); // Clear the TTL interval too
    },
    computed: {
      zoom() : number {
        if (this.zrrBoundsStore.zrrBounds) {
          console.log(this.zrrBoundsStore.zrrBounds);
          return getCenterAndZoom(this.zrrBoundsStore.zrrBounds).zoom;
        }
        return 14;
      },
      center() : Position {
        if (this.zrrBoundsStore.zrrBounds)
        {
          console.log(this.zrrBoundsStore.zrrBounds);
          return getCenterAndZoom(this.zrrBoundsStore.zrrBounds).center;
        }
        return [47.41322, -1.4];
      },
      personnesWithPosition() : NoNullOrUndefined<Personne>[] {
        return this.geoDataStore.geoRessources.filter(isPersonne).filter(p => p.position) as NoNullOrUndefined<Personne>[];
        },
        vitrinesWithSecondsTTL(): Array<Vitrine & { ttlSec: number }> {
          // Use ttlUpdateTimestamp in calculation to ensure reactivity
          const now = this.now ? Date.now() : Date.now();
          return this.geoDataStore.geoRessources
          .filter(isVitrine)
          .map(v => ({
            ...v, 
            ttlSec: Math.round((new Date(v.vitrineTTL).getTime() - now) / 1000)
          }));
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