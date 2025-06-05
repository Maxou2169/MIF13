<script setup lang="ts">
import { ref } from 'vue';
import { API_BASE_URL } from '@/constants';

const login = ref('');
const password = ref('');
const errorMessage = ref('');

const emit = defineEmits(['loginEvent']);
const props = defineProps({
  messageError: String
});

async function loginUser() {
  try {
    const req = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ login: login.value, password: password.value }),
    });

    if (req.status !== 204) {
      errorMessage.value = 'Erreur lors de la connexion';
      return;
    }

    const token = req.headers.get('Authorization');
    if (!token) {
      errorMessage.value = 'Aucun token reçu. Veuillez réessayer.';
      return;
    }

    sessionStorage.setItem('JWT_TOKEN', token.split(' ')[1]);
    sessionStorage.setItem('login', login.value);

    emit('loginEvent', { token: token.split(' ')[1], login: login.value });

  } catch (err) {
    errorMessage.value = 'Erreur de connexion au serveur.';
  }
}
</script>

<template>
  <div class="login-container">

    <form @submit.prevent="loginUser" class="login-form">
      <div class="form-group">
        <label for="login">Nom d'utilisateur</label>
        <input type="text" v-model="login" id="login" placeholder="Entrez votre nom d'utilisateur" />
      </div>

      <div class="form-group">
        <label for="password">Mot de passe</label>
        <input type="password" v-model="password" id="password" placeholder="Entrez votre mot de passe" />
      </div>

      <button type="submit" class="btn-submit">Connexion</button>
    </form>

    <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
  </div>
</template>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  text-align: center;
}

h2 {
  color: #333;
  margin-bottom: 20px;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.form-group {
  margin-bottom: 15px;
  text-align: left;
}

label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
  color: #555;
}

input {
  width: 100%;
  padding: 10px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

input:focus {
  border-color: #007bff;
  outline: none;
  box-shadow: 0 0 5px rgba(0, 123, 255, 0.5);
}

.btn-submit {
  width: 100%;
  padding: 10px;
  font-size: 16px;
  color: #fff;
  background-color: #007bff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.btn-submit:hover {
  background-color: #0056b3;
}

.error {
  color: red;
  font-weight: bold;
  margin-top: 1rem;
}
</style>
