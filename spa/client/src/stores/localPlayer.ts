import { defineStore } from 'pinia'
import type { GeoResource, Personne, Position } from '@/models/georesource.model';
import { localPlayer, localPlayer as lpmock } from '@/mocks/geoMockData';
import { SERVER_EXPRESS } from '@/constants';

export type NoNullOrUndefined<T> = {
  [K in keyof T]-?: Exclude<T[K], null | undefined>;
};

export const useLocalPlayerStore = defineStore('localPlayer', {
  state: () => ({
    localPlayer: lpmock as NoNullOrUndefined<Personne>,
  }),
  actions: {
    async setPosition(newPos : Position) {
      try {
        const response = await fetch(`${SERVER_EXPRESS}/game/resources/${sessionStorage.getItem("login")}/position`, {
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
      this.$state.localPlayer.position = newPos;
    }
  }
})