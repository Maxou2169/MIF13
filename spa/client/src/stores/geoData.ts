import { defineStore } from 'pinia'
import { isPersonne, type GeoResource, type Personne, type Vitrine } from '@/models/georesource.model';
import { geoMockData } from '@/mocks/geoMockData';
import { SERVER_EXPRESS } from '@/constants';

export const useGeoDataStore = defineStore('geoData', {
    state: () => ({
        geoRessources : geoMockData as GeoResource[]
    }),
    actions: {
        async getFromAPI() {
            try {
                const req = await fetch(`${SERVER_EXPRESS}/game/resources`, {
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                    },
                });
                
                if (!req.ok)
                    throw new Error("Erreur lors de la récupération de la ZRR");
                    
                const ressources = await req.json();
                console.log("New ressources fetched : ", ressources);
                this.$state.geoRessources = ressources as GeoResource[];
            } catch (e) {
                console.error(e instanceof Error ? e.message : 'Unknown error');
            }
        },
        async traiterVitrine(vitrine : Vitrine) : Promise<boolean> {
            const req = await fetch(`${SERVER_EXPRESS}/game/resources/${vitrine.id}/`, {
                method: "POST",
                headers: {
                    'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                },
                body : JSON.stringify({operationType: "VITRINE"}) // TODO Comprendre et changer ce qu'il faut mettre ici
            });

            return req.ok;
        }
    },
    getters: {
        currentPlayer: (state) : Personne | null => {
            return state.geoRessources.filter(isPersonne).filter(gr => gr.id === sessionStorage.get("login"))?.[0];
        }
    }
})
