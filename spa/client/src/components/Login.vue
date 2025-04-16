<script setup lang="ts">
import { ref } from 'vue';

const login = ref('');
const password = ref('');

const emit = defineEmits(['loginEvent']);
const props = defineProps({
  message: String,
  messageError: String
});

async function loginUser() {
  console.log('Tentative de connexion avec :', login.value, password.value);
  
  emit('loginEvent', { login: login.value, password: password.value });
}
</script>

<template>
  <h2>{{ message }}</h2>

  <label for="login">Login : </label>
  <input type="text" v-model="login" id="login" />
  <br />

  <label for="password">Password : </label>
  <input type="password" v-model="password" id="password" />
  <br />

  <button @click="loginUser">Connexion</button>

  <p v-if="messageError" class="error">{{ messageError }}</p>
</template>



<style scoped>
.error {
  color: red;
  font-weight: bold;
  margin-top: 1rem;
}
</style>