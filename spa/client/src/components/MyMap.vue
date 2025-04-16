<template>
  <section>
    <h2>Carte</h2>
    <p class="content">
      <strong>TODO :</strong> mettre à jour les positions des différents objets sur la carte.
    </p>
    <div id="map"></div>
  </section>
</template>

<script setup lang="ts">
import { map, latLng, tileLayer, marker } from "leaflet";
import type { MapOptions } from "leaflet";
import "leaflet/dist/leaflet.css";

const options: MapOptions = {
  center: latLng(45.782, 4.8656),
  zoom: 19,
};

const mymap = map('map', options);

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

marker([45.78207, 4.86559])
  .addTo(mymap)
  .bindPopup('Entrée du bâtiment<br><strong>Nautibus</strong>.')
  .openPopup();
</script>

<style scoped>
#map {
  height: 400px;
  width: 100%;
  border: 1px solid;
}
</style>
