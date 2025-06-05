import { createRouter, createWebHistory } from 'vue-router'
import MyMapView from '@/views/MyMapView.vue'
import UpdateUser from '@/views/UpdateUserView.vue'
import Capture from '@/views/CaptureView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/map',
      name: 'map',
      component: MyMapView,
      meta: { requiresAuth: true }
    },
    {
      path: '/update-user',
      name: 'update-user',
      component: UpdateUser,
      meta: { requiresAuth: true },
    },
    {
      path: '/capture',
      name: 'capture',
      component: Capture,
      meta: { requiresAuth: true },
    }
  ],
})

router.beforeEach((to, from, next) => {
  const token = sessionStorage.getItem("JWT_TOKEN");

  if (to.meta.requiresAuth && !token) {
    next('/');
  } else {
    next();
  }
});

export default router
