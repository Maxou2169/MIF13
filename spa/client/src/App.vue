<script setup lang="ts">
import { RouterLink, RouterView, useRouter } from 'vue-router';
import HelloWorld from './components/HelloWorld.vue';
import Login from './components/Login.vue';
import { ref } from 'vue';


const CAS_URL = "http://localhost:8080";

const logged = ref(!!sessionStorage.getItem("JWT_TOKEN"));
const errorMessage = ref("");

const router = useRouter();

async function handleLogin({ login, password }: { login: string; password: string }) {
  try {
    const req = await fetch(`${CAS_URL}/login`, {
      method: "POST",
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ login, password })
    });

    if (req.status !== 204) {
      errorMessage.value = "Erreur lors de la connexion";
      return;
    }

    const token = req.headers.get("Authorization");
    if (!token) {
      errorMessage.value = "Aucun token reçu. Veuillez réessayer.";
      return;
    }

    sessionStorage.setItem("JWT_TOKEN", token.split(" ")[1]);
    logged.value = true;
    errorMessage.value = "";
    router.push('/map');
  } catch (err) {
    console.error("Erreur de requête :", err);
    errorMessage.value = "Erreur de connexion au serveur.";
  }
}

function handleLogout() {
  sessionStorage.removeItem("JWT_TOKEN");
  logged.value = false;
  router.push('/');
}

</script>

<template>

  <main>
    <div v-if="logged">
      <HelloWorld msg="Vous êtes connecté !" />
      <p>Bienvenue sur l'application.</p>
      <button @click="handleLogout">Déconnexion</button>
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
}
</style>
