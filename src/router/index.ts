import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/style01',
      name: 'style01',
      component: () => import('@/views/Style01.vue'),
    },
    {
      path: '/style02',
      name: 'style02',
      component: () => import('@/views/Style02.vue'),
    },
    {
      path: '/style03',
      name: 'style03',
      component: () => import('@/views/Style03.vue'),
    },
    {
      path: '/style04',
      name: 'style04',
      component: () => import('@/views/Style04.vue'),
    },
    {
      path: '/style05',
      name: 'style05',
      component: () => import('@/views/Style05.vue'),
    },
    {
      path: '/style06',
      name: 'style06',
      component: () => import('@/views/Style06.vue'),
    },
    {
      path: '/style07',
      name: 'style07',
      component: () => import('@/views/Style07.vue'),
    },
  ],
})

export default router
