import { ref, type Ref } from 'vue'
import { defineStore } from 'pinia'
import type { Perimeter } from '@/models/georesource.model';
import { SERVER_EXPRESS } from '@/constants';

export const useZRRStore = defineStore('zrrBounds', {
    state: () => ({
        zrrBounds: [
            [45.750000, 4.800000],
            [45.770000, 4.850000],
        ] as Perimeter,
        isLoading: false,
        error: null as string | null
    }),
    actions: {
        async fetchZRRBounds() {
            try {
                const req = await fetch(`${SERVER_EXPRESS}/game/zrr`, {
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                    },
                });
                
                if (!req.ok)
                    throw new Error("Erreur lors de la récupération de la ZRR");
                    
                const pos = await req.json();
                this.$state.zrrBounds = pos as Perimeter;
            } catch (e) {
                this.$state.error = e instanceof Error ? e.message : 'Unknown error';
                console.error(this.$state.error);
            } finally {
                this.$state.isLoading = false;
            }
        }
    }
})