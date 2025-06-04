<template>
  <section>
    <h2>Carte</h2>
    <l-map :zoom="zoom" :center="center" :useGlobalLeaflet="false" style="height: 500px; width: 100%;" id="map">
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

const getLocalPlayerPosition = (prevPos : Position) : Position => { // TODO Passer à une récup par GPS
  const randomOffset = () => (Math.random() - 0.5) * 0.005;

  prevPos[0] += randomOffset();
  prevPos[1] += randomOffset();

  return prevPos;
};

let intervalId : number;
let ttlIntervalId : number;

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
      now: Date.now() // Add this to trigger reactivity
    }
  },
  async created() {
    await this.zrrBoundsStore.fetchZRRBounds();
    
    // Existing interval
    intervalId = setInterval(() => {
      // Loop
      this.localPlayerStore.setPosition(getLocalPlayerPosition(this.localPlayerStore.localPlayer.position));
      this.geoDataStore.getFromAPI();
    }, 5000);
    
    // Add a new interval for TTL updates
    ttlIntervalId = setInterval(() => {
      this.now = Date.now(); // Update timestamp to trigger computed property
    }, 1000);
  },
  deactivated() {
    clearInterval(intervalId);
    clearInterval(ttlIntervalId); // Clear the TTL interval too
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