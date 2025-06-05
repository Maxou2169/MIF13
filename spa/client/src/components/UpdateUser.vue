<template>
  <div class="user-update-container">
    <h2>Modifier l'utilisateur</h2>
    <form @submit.prevent="updateUser">
      <div class="form-group">
        <label for="login">Nom d'utilisateur</label>
        <input id="login" type="text" :value="userId" readonly />
      </div>

      <div class="form-group">
        <label for="password">Mot de passe</label>
        <input id="password" type="password" placeholder="Entrez un nouveau mot de passe" />
      </div>

      <div class="form-group">
        <label for="roles">Rôle</label>
        <select id="roles">
          <option v-if="isAdmin" value="ADMIN">Admin</option>
          <option value="VOLEUR">Voleur</option>
          <option value="POLICIER">Policier</option>
        </select>
      </div>

      <button type="submit" class="btn-submit">Mettre à jour</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { API_BASE_URL } from '@/constants';

const isAdmin = ref(false);

const checkIfAdmin = () => {
  const token = sessionStorage.getItem('JWT_TOKEN');
  if (token) {
    try {
      const decodedToken = JSON.parse(atob(token.split('.')[1]));
      if (decodedToken.species === 'ADMIN') {
        isAdmin.value = true;
      }
    } catch (error) {
      console.error('Erreur lors du décodage du token:', error);
    }
  }
};

onMounted(() => {
  checkIfAdmin();
});

const userId = sessionStorage.getItem('login');

const updateUser = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionStorage.getItem('JWT_TOKEN')}`,
      },
      body: JSON.stringify({
        login: (document.getElementById('login') as HTMLInputElement)?.value,
        password: (document.getElementById('password') as HTMLInputElement)?.value,
        species: (document.getElementById('roles') as HTMLInputElement)?.value,
      }),
    });
    if (res.ok) {
      alert('Utilisateur mis à jour avec succès');
    } else {
      alert('Erreur lors de la mise à jour');
    }
  } catch (error) {
    console.error(error);
  }
};
</script>

<style scoped>
.user-update-container {
  max-width: 400px;
  margin: 50px auto;
  padding: 20px;
  background-color: #f9f9f9;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

h2 {
  text-align: center;
  color: #333;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

label {
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
  color: #555;
}

input,
select {
  width: 100%;
  padding: 10px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
}

input:focus,
select:focus {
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
</style>