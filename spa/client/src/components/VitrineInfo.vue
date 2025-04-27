<template>
    <div class="vitrine-info">
      <p>Vous êtes proche de la vitrine : <strong>{{ vitrineId }}</strong></p>
      <p>TTL restant : <strong>{{ ttl }}</strong> secondes</p>
    </div>
  </template>
  
  <script setup lang="ts">
  import { defineProps } from 'vue';
  
  defineProps({
    vitrineId: String,
    ttl: Number,
  });
  </script>
  
  <style scoped>
  .vitrine-info {
    position: absolute;
    top: 10px;
    left: 10px;
    background-color: rgba(0, 0, 255, 0.9); /* Bleu en arrière-plan */
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 5px;
    z-index: 1000;
    }
  </style>