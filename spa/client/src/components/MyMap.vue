<template>
  <section>
    <h2>Carte</h2>
    <div id="map"></div>
    <VitrineInfo
      v-if="nearbyVitrine"
      :vitrineId="nearbyVitrine.id"
      :ttl="nearbyVitrine.ttl"
    />
    <div class="update-link">
      <RouterLink to="/update-user">Mettre à jour mon profil</RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { map, tileLayer, marker, rectangle } from "leaflet";
import "leaflet/dist/leaflet.css";
import { geoMockData, localPlayer } from '@/mocks/geoMockData';
import { SERVER_EXPRESS } from '@/constants';
import { calculateDistance } from '@/utils';
import VitrineInfo from './VitrineInfo.vue';
import { useRoute } from 'vue-router';

let mymap: any;
let localPlayerMarker: any;
let updateInterval: any;
const nearbyVitrine = ref<{ id: string; ttl: number } | null>(null);

// Ajout ZRR
const zrrBounds: [[number, number], [number, number]] = [
      [45.750000, 4.800000],
      [45.770000, 4.850000],
    ];

const route = useRoute();

const checkProximityToVitrines = () => {
  if (route.path !== '/map') return;
  geoMockData
    .filter((resource) => resource.role === 'VITRINE')
    .forEach((vitrine) => {
      const distance = calculateDistance(localPlayer.position as [number, number], vitrine.position as [number, number]);
      if (distance <= 5) {
        const ttl = Math.round((new Date((vitrine as any).vitrineTTL).getTime() - Date.now()) / 1000);
        if (ttl > 0) {
          nearbyVitrine.value = { id: vitrine.id, ttl };
          updateVitrineStatus(nearbyVitrine.value.id, 'operation')
        } else {
          nearbyVitrine.value = null; // TTL expiré
        }
      }
    });
  };

const updateVitrineStatus = async (vitrineId: string, operationType: string) => {
  try {
    const response = await fetch(`${SERVER_EXPRESS}/game/resources/${nearbyVitrine.value?.id}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
      },
      body: JSON.stringify({ operationType })
    });

    if (response.ok) {
      console.log('Vitrine mise à jour')
    } else {
      const error = await response.json();
      console.error('Erreur lors du traitement de la vitrine:', error);
    }
  } catch (error) {
    console.error('Erreur réseau lors du traitement de la vitrine:', error);
  }
}

// Simulation mouvement joueur local
const simulateLocalPlayerMovement = () => {
  const randomOffset = () => (Math.random() - 0.5) * 0.001;
  localPlayer.position[0] += randomOffset();
  localPlayer.position[1] += randomOffset();
};

// Envoie position vers server express
const sendLocalPlayerPosition = async () => {
  try {
    const response = await fetch(`${SERVER_EXPRESS}/game/resources/${localPlayer.id}/position`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
      },
      body: JSON.stringify(localPlayer.position)
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('Erreur lors de l\'envoi de la position:', error);
    }
  } catch (error) {
    console.error('Erreur réseau lors de l\'envoi de la position:', error);
  }
};

onMounted(() => {
  const mapElement = document.getElementById('map');
  if (mapElement) {
    mymap = map(mapElement);

    tileLayer(
      'https://api.mapbox.com/v4/mapbox.satellite/{z}/{x}/{y}@2x.jpg90?access_token=pk.eyJ1IjoieGFkZXMxMDExNCIsImEiOiJjbGZoZTFvbTYwM29sM3ByMGo3Z3Mya3dhIn0.df9VnZ0zo7sdcqGNbfrAzQ',
      {
        maxZoom: 22,
        minZoom: 1,
        attribution:
          'Map data &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors, ' +
          '<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC-BY-SA</a>, ' +
          'Imagery © <a href="https://www.mapbox.com/">Mapbox</a>',
        id: 'mapbox/streets-v11',
        tileSize: 512,
        zoomOffset: -1,
      }
    ).addTo(mymap);

    mymap.fitBounds(zrrBounds);

    rectangle(zrrBounds, { color: 'red', weight: 2 }).addTo(mymap).bindPopup('ZRR');

    localPlayerMarker = marker(localPlayer.position as [number, number])
      .addTo(mymap)
      .bindPopup(`<strong>${localPlayer.id}</strong><br>Rôle : ${localPlayer.role}`)
      .openPopup();

    // Maj coordonnées joueur local
    updateInterval = setInterval(() => {
      simulateLocalPlayerMovement();
      localPlayerMarker.setLatLng(localPlayer.position as [number, number]);
      sendLocalPlayerPosition();
      checkProximityToVitrines();
    }, 5000);

    const token = sessionStorage.getItem("JWT_TOKEN");
    console.log(token)
    let loggedUserSpecies = '';
    if (token) {
      try {
        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        loggedUserSpecies = decodedToken.species;
      } catch (error) {
        console.error('Erreur lors du décodage du token:', error);
      }
    }
    
    rectangle(zrrBounds, { color: 'red', weight: 2 }).addTo(mymap).bindPopup('Zone à Risque Restreinte (ZRR)');

    // Joueurs
    geoMockData
      .filter((item) => item.role === loggedUserSpecies)
      .forEach((player) => {
        marker(player.position as [number, number])
          .addTo(mymap)
          .bindPopup(`<strong>${player.id}</strong><br>Rôle : ${player.role}`);
      });

      // Vitrine
      geoMockData
      .filter((item) => item.role === 'VITRINE')
      .forEach((vitrine) => {
        const ttl = (vitrine as any).vitrineTTL;
        const ttlMessage = ttl && new Date(ttl) > new Date()
          ? `TTL restant : ${Math.round((new Date(ttl).getTime() - Date.now()) / 1000)} secondes`
          : 'Pillée/Fermée';

        marker(vitrine.position as [number, number])
          .addTo(mymap)
          .bindPopup(`<strong>${vitrine.id}</strong><br>${ttlMessage}`);
      });
      
  } else {
    console.error("L'élément #map n'a pas été trouvé.");
  }
});
</script>

<style scoped>
#map {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0; /* Assurez-vous que la carte est en arrière-plan */
}

.update-link {
  position: absolute;
  bottom: 10px;
  left: 10px;
  z-index: 1000; /* Assurez-vous que le lien est au-dessus de la carte */
  background-color: rgba(255, 255, 255, 0.8);
  padding: 5px 10px;
  border-radius: 5px;
}

.update-link a {
  color: #007bff;
  text-decoration: none;
}

.update-link a:hover {
  text-decoration: underline;
}
</style>