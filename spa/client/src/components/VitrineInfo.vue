<template>
    <div class="vitrine-info">
      <div v-if="!processed">
        <p>Vous êtes proche de la vitrine : <strong>{{ vitrine.id }}</strong></p>
        <p>TTL restant : <strong>{{ vitrine.ttlSec }}</strong> secondes</p>
      </div>
      <div v-else>
        <p>Bravo d'avoir géré cette vitrine!</p>
      </div>
    </div>
  </template>
  
  <script lang="ts">
import { useGeoDataStore } from '@/stores/geoData';
import { type Vitrine } from '@/models/georesource.model';


export default {
  props: {
    vitrine: {
      type: Object as () => Vitrine & { ttlSec: number },
      required: true
    }
  },
  data() {
    return {
      geoRessourcesStore: useGeoDataStore(),
      processed: false
    }
  },
  async created() {
    await this.geoRessourcesStore.traiterVitrine(this.vitrine);
    this.processed = true;
  }
}
  </script>
  
  <style scoped>
  .vitrine-info {
    position: absolute;
    top: 10px;
    left: 10px;
    background-color: rgba(0, 0, 255, 0.9); /* Bleu en arrière-plan */
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 5px;
    z-index: 1000;
    }
  </style>