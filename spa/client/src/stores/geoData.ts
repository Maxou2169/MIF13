import { defineStore } from 'pinia'
import { isPersonne, type GeoResource, type Personne, type Vitrine } from '@/models/georesource.model';
import { geoMockData } from '@/mocks/geoMockData';
import { SERVER_EXPRESS } from '@/constants';
import { useRouter } from 'vue-router';

export const useGeoDataStore = defineStore('geoData', {
    state: () => ({
        geoRessources : geoMockData as GeoResource[],
        capturedThieves: [] as string[]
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
        },
        async getVoleur(): Promise<boolean> {
            try {
                const req = await fetch(`${SERVER_EXPRESS}/game/thieves`, {
                    method: "GET",
                    headers: {
                        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                    }
                });

                if(req.status === 404) {
                    console.warn("Aucun voleur à capturer pour le moment.");
                    return false;
                }
        
                const voleurs = await req.json();
                if (!Array.isArray(voleurs) || voleurs.length === 0) {
                    console.warn("Aucun voleur à capturer pour le moment.");
                    return false;
                }
                console.log("Voleurs récupérés : ", voleurs);
        
                // Parcourt les voleurs et les capture
                for (const voleur of voleurs) {
                    const captureReq = await fetch(`${SERVER_EXPRESS}/game/thieves/${voleur.id}/capture`, {
                        method: "POST",
                        headers: {
                            'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
                        }
                    });
        
                    if (captureReq.ok) {
                        console.log(`Voleur ${voleur.id} capturé avec succès`);
                        this.capturedThieves.push(voleur.id);
                    } else {
                        console.error(`Erreur lors de la capture du voleur ${voleur.id}`);
                    }
                }
        
                return true;
            } catch (error) {
                console.error("Erreur réseau lors de la récupération ou de la capture des voleurs :", error);
                return false;
            }
        }
    },
    getters: {
        currentPlayer: (state) : Personne | null => {
            return state.geoRessources.filter(isPersonne).filter(gr => gr.id === sessionStorage.get("login"))?.[0];
        },
        capturedThievesList: (state): string[] => {
            return state.capturedThieves; // Retourne la liste des voleurs capturés
        }
    }
})
