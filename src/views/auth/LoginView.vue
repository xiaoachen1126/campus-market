<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Key, Lock, User } from '@element-plus/icons-vue'
import AuthShell from '@/layouts/AuthShell.vue'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const errorMessage = ref('')

const form = reactive({
  username: '',
  password: ''
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 16, message: '用户名长度为 3-16 位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' }
  ]
}

const registerLink = computed(() => ({
  path: '/register',
  query: route.query.redirect ? { redirect: String(route.query.redirect) } : {}
}))

function resolveRedirect() {
  const redirect = route.query.redirect
  const fallback = '/dashboard'
  if (typeof redirect !== 'string') return fallback
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return fallback
  if (redirect.startsWith('/login') || redirect.startsWith('/register')) return fallback
  return redirect
}

async function handleSubmit() {
  errorMessage.value = ''
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const user = await userStore.login({
      username: form.username.trim(),
      password: form.password
    })
    ElMessage.success(`欢迎回来，${user.nickname}`)
    router.replace(resolveRedirect())
  } catch (error) {
    errorMessage.value = error.message || '登录失败，请检查用户名和密码'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthShell>
    <div class="auth-heading">
      <p class="auth-heading__eyebrow">WELCOME BACK</p>
      <h2>欢迎回来</h2>
      <p>登录后管理你的闲置好物，也让更多物品在校园里遇见需要它的人。</p>
    </div>

    <el-alert
      v-if="errorMessage"
      class="auth-alert"
      :title="errorMessage"
      type="error"
      :closable="false"
      show-icon
    />

    <el-form
      ref="formRef"
      class="auth-form"
      :model="form"
      :rules="rules"
      label-position="top"
      @submit.prevent="handleSubmit"
    >
      <el-form-item label="用户名" prop="username">
        <el-input
          v-model="form.username"
          :prefix-icon="User"
          placeholder="请输入用户名"
          autocomplete="username"
          clearable
        />
      </el-form-item>

      <el-form-item label="密码" prop="password">
        <el-input
          v-model="form.password"
          :prefix-icon="Lock"
          type="password"
          show-password
          placeholder="请输入密码"
          autocomplete="current-password"
        />
      </el-form-item>

      <el-button class="auth-submit" type="primary" native-type="submit" :loading="loading">
        {{ loading ? '登录中…' : '登录' }}
      </el-button>
    </el-form>

    <p class="auth-switch">
      还没有账号？
      <router-link :to="registerLink">立即注册</router-link>
    </p>

    <p class="auth-inline-note">
      <el-icon><Key /></el-icon>
      <span>演示环境使用浏览器 localStorage 模拟服务端，登录状态与收藏刷新后不会丢失。</span>
    </p>
  </AuthShell>
</template>

<style scoped>
.auth-alert {
  margin-bottom: 18px;
  border-radius: 12px;
}
</style>
