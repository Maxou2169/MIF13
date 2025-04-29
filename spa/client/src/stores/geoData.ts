import { ref, type Ref } from 'vue'
import { defineStore } from 'pinia'
import type { GeoResource } from '@/models/georesource.model';
import { geoMockData } from '@/mocks/geoMockData';

export const useGeoDataStore = defineStore('geoData', () => {
    const geoRessources : Ref<GeoResource[], GeoResource[]> = ref(geoMockData); // TODO LOADER API + refresh

    return { geoRessources };
})
  