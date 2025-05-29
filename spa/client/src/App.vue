<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import HelloWorld from './components/HelloWorld.vue';
import Login from './components/Login.vue';

const logged = ref(!!sessionStorage.getItem('JWT_TOKEN'));
const errorMessage = ref('');
const router = useRouter();

function handleLogin({ token, login }: { token: string; login: string }) {
  sessionStorage.setItem('JWT_TOKEN', token);
  sessionStorage.setItem('login', login);
  logged.value = true;
  router.push('/map');
}

function handleLogout() {
  sessionStorage.removeItem('JWT_TOKEN');
  sessionStorage.removeItem("login")
  logged.value = false;
  router.push('/');
}
</script>

<template>
  <main class="app-container">
    <div v-if="logged">
      <HelloWorld msg="Vous êtes connecté !" />
      <button class="btn-logout" @click="handleLogout">Déconnexion</button>
    </div>
    <div v-else>
      <HelloWorld msg="Veuillez vous connecter." />
      <Login message="Connectez-vous pour continuer" :messageError="errorMessage" @loginEvent="handleLogin" />
    </div>
    <RouterView />
  </main>
</template>


<style scoped>
header {
  line-height: 1.5;
  max-height: 100vh;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }

  .btn-logout {
    position: fixed; 
    bottom: 50px;
    padding: 10px 20px;
    font-size: 16px;
    color: #fff;
    background-color: #dc3545; 
    border: none;
    border-radius: 5px;
    cursor: pointer;
  }
}
</style>
