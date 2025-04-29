import { ref, type Ref } from 'vue'
import { defineStore } from 'pinia'
import type { GeoResource, Position } from '@/models/georesource.model';
import { localPlayer as lpmock } from '@/mocks/geoMockData';
import { SERVER_EXPRESS } from '@/constants';

type NoNullOrUndefined<T> = {
    [K in keyof T]-?: Exclude<T[K], null | undefined>;
  };
  

export const useLocalPlayerStore = defineStore('localPLayer', () => {
    const localPlayer : Ref<NoNullOrUndefined<GeoResource>, NoNullOrUndefined<GeoResource>> = ref(lpmock); // TODO LOADER API + refresh

    const setPosition = async (newPos : Position) => {
        try {
            const response = await fetch(`${SERVER_EXPRESS}/game/resources/${localPlayer.value.id}/position`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
              },
              body: JSON.stringify(newPos)
            });
        
            if (!response.ok) {
              const error = await response.json();
              console.error('Erreur lors de l\'envoi de la position:', error);
            }
          } catch (error) {
            console.error('Erreur réseau lors de l\'envoi de la position:', error);
          }
          localPlayer.value.position = newPos;
    }

    return { localPlayer, setPosition };
})
  