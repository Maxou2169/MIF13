import { defineStore } from 'pinia'
import type { GeoResource, Personne, Position } from '@/models/georesource.model';
import { localPlayer, localPlayer as lpmock } from '@/mocks/geoMockData';
import { SERVER_EXPRESS } from '@/constants';
import { useRouter } from 'vue-router';

export type NoNullOrUndefined<T> = {
  [K in keyof T]-?: Exclude<T[K], null | undefined>;
};

export const useLocalPlayerStore = defineStore('localPlayer', {
  state: () => ({
    localPlayer: lpmock as NoNullOrUndefined<Personne>,
    offset: [0, 0] as [number, number],
  }),
  actions: {
    async setPosition(rawPos: Position) : Promise<boolean> {
      const correctedPos: Position = [
        rawPos[0] + this.offset[0],
        rawPos[1] + this.offset[1]
      ];
      console.log('Envoi de la position corrigée :', correctedPos);
      try {
        const response = await fetch(`${SERVER_EXPRESS}/game/resources/${sessionStorage.getItem("login")}/position`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
          },
          body: JSON.stringify(correctedPos)
        });

        console.log('Réponse du serveur:', response.status, response.statusText);

        if(response.status === 410)
        {
          return false;
        }
        
        if (!response.ok) {
          const error = await response.json();
          console.error('Erreur lors de l\'envoi de la position:', error);
        }
      } catch (error) {
        console.error('Erreur réseau lors de l\'envoi de la position:', error);
      }

      this.$state.localPlayer.position = correctedPos;
      return true;
    },

    calibrateOffset(measuredPos: Position, referencePos: Position) { //TODO Réecrire pour set position moyenne
      this.offset = [
        referencePos[0] - measuredPos[0],
        referencePos[1] - measuredPos[1]
      ];
      console.log('Calibration offset mise à jour :', this.offset);
    }
  }
})
