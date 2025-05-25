import { ref, type Ref } from 'vue'
import { defineStore } from 'pinia'
import type { Perimeter } from '@/models/georesource.model';
import { SERVER_EXPRESS } from '@/constants';

export const useZRRStore = defineStore('zrrBounds', () => {
    // Initial empty state
    const zrrBounds: Ref<Perimeter | null> = ref([
      [45.750000, 4.800000],
      [45.770000, 4.850000],
    ]);
    const isLoading: Ref<boolean> = ref(false);
    const error: Ref<string | null> = ref(null);

    const fetchZRRBounds = async () => {
        isLoading.value = true;
        error.value = null;
        
        try {
            const req = await fetch(`${SERVER_EXPRESS}/game/zrr`, {
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                },
            });
            
            if (!req.ok)
                throw new Error("Erreur lors de la récupération de la ZRR");
                
            const pos = await req.json();
            zrrBounds.value = pos as Perimeter;
        } catch (e) {
            error.value = e instanceof Error ? e.message : 'Unknown error';
            console.error(error.value);
        } finally {
            isLoading.value = false;
        }
    }

    // Execute the fetch immediately
    fetchZRRBounds();

    return { zrrBounds, isLoading, error, fetchZRRBounds };
})
