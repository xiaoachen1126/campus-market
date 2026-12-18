<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { InfoFilled, Lock, User, UserFilled } from '@element-plus/icons-vue'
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
  nickname: '',
  password: '',
  confirmPassword: ''
})

function validateConfirmPassword(rule, value, callback) {
  if (!value) return callback(new Error('请再次输入密码'))
  if (value !== form.password) return callback(new Error('两次输入的密码不一致'))
  callback()
}

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_]{3,16}$/,
      message: '用户名需为 3-16 位字母、数字或下划线',
      trigger: 'blur'
    }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 12, message: '昵称需为 2-12 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码需为 6-20 位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const loginLink = computed(() => ({
  path: '/login',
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
    const user = await userStore.register({
      username: form.username.trim(),
      nickname: form.nickname.trim(),
      password: form.password
    })
    ElMessage.success(`注册成功，欢迎你，${user.nickname}`)
    router.replace(resolveRedirect())
  } catch (error) {
    errorMessage.value = error.message || '注册失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthShell>
    <div class="auth-heading">
      <p class="auth-heading__eyebrow">JOIN THE CIRCLE</p>
      <h2>创建校园账号</h2>
      <p>用几秒钟加入小尘二手，把闲置交给下一个刚好需要它的同学。</p>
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
          placeholder="3-16 位字母、数字或下划线"
          autocomplete="username"
          clearable
        />
      </el-form-item>

      <el-form-item label="昵称" prop="nickname">
        <el-input
          v-model="form.nickname"
          :prefix-icon="UserFilled"
          placeholder="同学们会看到的名字"
          maxlength="12"
          show-word-limit
          clearable
        />
      </el-form-item>

      <el-form-item label="密码" prop="password">
        <el-input
          v-model="form.password"
          :prefix-icon="Lock"
          type="password"
          show-password
          placeholder="6-20 位密码"
          autocomplete="new-password"
        />
      </el-form-item>

      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          :prefix-icon="Lock"
          type="password"
          show-password
          placeholder="再次输入密码"
          autocomplete="new-password"
        />
      </el-form-item>

      <el-button class="auth-submit" type="primary" native-type="submit" :loading="loading">
        {{ loading ? '注册中…' : '注册并登录' }}
      </el-button>
    </el-form>

    <p class="auth-switch">
      已经有账号了？
      <router-link :to="loginLink">返回登录</router-link>
    </p>

    <p class="auth-inline-note">
      <el-icon><InfoFilled /></el-icon>
      <span>注册信息只保存在当前浏览器的本地模拟数据库中，不会上传到任何服务器。</span>
    </p>
  </AuthShell>
</template>

<style scoped>
.auth-alert {
  margin-bottom: 18px;
  border-radius: 12px;
}
</style>
