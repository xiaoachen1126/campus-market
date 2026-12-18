import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: '登录', guestOnly: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { title: '注册', guestOnly: true }
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '仪表盘' }
      },
      {
        path: 'items',
        name: 'ItemList',
        component: () => import('@/views/items/ItemListView.vue'),
        meta: { title: '闲置广场' }
      },
      {
        path: 'items/:id',
        name: 'ItemDetail',
        component: () => import('@/views/items/ItemDetailView.vue'),
        meta: { title: '物品详情', activeMenu: '/items' }
      },
      {
        path: 'favorites',
        name: 'Favorites',
        component: () => import('@/views/FavoritesView.vue'),
        meta: { title: '我的收藏' }
      },
      {
        path: 'settings',
        component: () => import('@/views/settings/SettingsView.vue'),
        redirect: '/settings/profile',
        meta: { title: '设置', activeMenu: '/settings' },
        children: [
          {
            path: 'profile',
            name: 'ProfileSettings',
            component: () => import('@/views/settings/ProfileView.vue'),
            meta: { title: '个人资料', activeMenu: '/settings' }
          },
          {
            path: 'appearance',
            name: 'AppearanceSettings',
            component: () => import('@/views/settings/AppearanceView.vue'),
            meta: { title: '主题外观', activeMenu: '/settings' }
          }
        ]
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面不存在' }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  }
})

function isSafeRedirect(redirect) {
  return (
    typeof redirect === 'string' &&
    redirect.startsWith('/') &&
    !redirect.startsWith('//') &&
    !redirect.startsWith('/login') &&
    !redirect.startsWith('/register')
  )
}

router.beforeEach((to) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return {
      name: 'Login',
      query: { redirect: to.fullPath }
    }
  }

  if (to.meta.guestOnly && userStore.isLoggedIn) {
    return isSafeRedirect(to.query.redirect) ? to.query.redirect : '/dashboard'
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · 小尘二手` : '小尘二手 · 校园闲置交易平台'
})

export default router
