<template>
      <l-marker 
        :latLng="personne.position"
      >
        <l-icon
          :icon-url="playerImageUrl"
        />
        <LPopup>
          <div>
            {{ personne.id }} <br />
            {{ personne.vitrinesTraitees }} vitrines traitées
          </div>
        </LPopup>
      </l-marker>
</template>

<script lang="ts">
import { API_BASE_URL } from '@/constants';
import type { Personne } from '@/models/georesource.model';
import type { NoNullOrUndefined } from '@/stores/localPlayer';
import { LIcon, LMarker, LPopup } from '@vue-leaflet/vue-leaflet';

interface CASUser {
  login : string,
  species : string,
  imageUrl : string
}

export default {
  components: { LMarker, LPopup, LIcon },
    props: {
        personne: {
            type: Object as () => NoNullOrUndefined<Personne>,
            required: true
        }
    },
    data: () =>  ({
        playerImageUrl : "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png"
    }),
    async created() {
        const req = await fetch(`${API_BASE_URL}/users/${this.personne.id}/picture`, {
          headers: {
              'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
          },
        });
        if (!req.ok)
          return;
        const anwser = await req.json() as CASUser;
        if (anwser.imageUrl)
          this.playerImageUrl = anwser.imageUrl;
    }
    
}
</script>