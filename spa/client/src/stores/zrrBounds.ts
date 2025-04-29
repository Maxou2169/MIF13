import { ref, type Ref } from 'vue'
import { defineStore } from 'pinia'
import type { Perimeter } from '@/models/georesource.model';

export const useZRRStore = defineStore('zrrBounds', () => {
    const zrrBounds : Ref<Perimeter, Perimeter> = ref([
        [45.750000, 4.800000],
        [45.770000, 4.850000],
    ]);

    return { zrrBounds };
})
  