import { ref, type Ref } from 'vue';
import { defineStore } from 'pinia';
import type { Perimeter } from '@/models/georesource.model';
import { SERVER_EXPRESS } from '@/constants';

export const useZRRStore = defineStore('zrrBounds', {
    state: () => ({
        zrrBounds: null as Perimeter | null, // Supprime le cas de base
        isLoading: false,
        error: null as string | null,
    }),
    actions: {
        async fetchZRRBounds() {
            this.$state.isLoading = true; // Indique que la récupération est en cours
            try {
                const req = await fetch(`${SERVER_EXPRESS}/game/zrr`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                    },
                });

                if (!req.ok) {
                    throw new Error("Erreur lors de la récupération de la ZRR");
                }

                const pos = await req.json();
                console.log("New ZRR bounds fetched : ", pos);
                this.$state.zrrBounds = pos as Perimeter;
            } catch (e) {
                this.$state.error = e instanceof Error ? e.message : 'Unknown error';
                console.error(this.$state.error);
            } finally {
                this.$state.isLoading = false;
            }
        },
    },
});