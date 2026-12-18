<script setup>
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Check, RefreshLeft, UserFilled } from '@element-plus/icons-vue'
import { AVATAR_OPTIONS, DEFAULT_AVATAR } from '@/constants/market'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const formRef = ref(null)
const saving = ref(false)

const form = reactive({
  nickname: userStore.profile?.nickname || '',
  avatar: userStore.profile?.avatar || DEFAULT_AVATAR,
  bio: userStore.profile?.bio || ''
})

const rules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 12, message: '昵称需为 2-12 个字符', trigger: 'blur' }
  ],
  avatar: [{ required: true, message: '请选择一个头像', trigger: 'change' }],
  bio: [{ max: 60, message: '个人简介不能超过 60 个字符', trigger: 'blur' }]
}

function syncFromStore() {
  Object.assign(form, {
    nickname: userStore.profile?.nickname || '',
    avatar: userStore.profile?.avatar || DEFAULT_AVATAR,
    bio: userStore.profile?.bio || ''
  })
  formRef.value?.clearValidate()
}

function selectAvatar(url) {
  form.avatar = url
  formRef.value?.clearValidate('avatar')
}

async function saveProfile() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    await userStore.updateProfile({
      nickname: form.nickname.trim(),
      avatar: form.avatar,
      bio: form.bio.trim()
    })
    ElMessage.success('个人资料已保存')
    formRef.value?.clearValidate()
  } catch {
    // 错误提示由 axios 响应拦截器统一处理。
  } finally {
    saving.value = false
  }
}

function resetProfile() {
  syncFromStore()
  ElMessage.info('已还原为当前保存的资料')
}

watch(
  () => userStore.profile,
  (profile) => {
    if (profile) syncFromStore()
  }
)
</script>

<template>
  <div class="profile-view">
    <div class="settings-section-title">
      <h3>基本资料</h3>
      <p>修改后会立即同步到顶部导航栏和之后发布的物品中。</p>
    </div>

    <div class="profile-layout">
      <aside class="profile-preview">
        <span class="profile-preview__label">资料预览</span>
        <div class="profile-preview__avatar">
          <img :src="form.avatar" :alt="form.nickname || '头像'" />
        </div>
        <strong>{{ form.nickname || '你的昵称' }}</strong>
        <p>{{ form.bio || '写一句简单的自我介绍，让同学更了解你。' }}</p>
        <div class="profile-preview__meta">
          <span>@{{ userStore.profile?.username }}</span>
          <el-tag size="small" round effect="light">
            {{ userStore.isAdmin ? '管理员' : '校园用户' }}
          </el-tag>
        </div>
      </aside>

      <el-form ref="formRef" class="profile-form" :model="form" :rules="rules" label-position="top">
        <el-form-item label="选择头像" prop="avatar">
          <div class="avatar-picker" role="group" aria-label="头像选择">
            <button
              v-for="option in AVATAR_OPTIONS"
              :key="option.url"
              type="button"
              class="avatar-option"
              :class="{ 'is-active': form.avatar === option.url }"
              :aria-label="`选择头像：${option.label}`"
              :aria-pressed="form.avatar === option.url"
              @click="selectAvatar(option.url)"
            >
              <img :src="option.url" :alt="option.label" />
              <span class="avatar-option__name">{{ option.label }}</span>
              <span v-if="form.avatar === option.url" class="avatar-option__check">
                <el-icon><Check /></el-icon>
              </span>
            </button>
          </div>
        </el-form-item>

        <div class="profile-form__grid">
          <el-form-item label="昵称" prop="nickname">
            <el-input
              v-model="form.nickname"
              :prefix-icon="UserFilled"
              maxlength="12"
              show-word-limit
              placeholder="2-12 个字符"
              clearable
            />
          </el-form-item>

          <el-form-item label="登录用户名">
            <el-input :model-value="userStore.profile?.username" disabled />
          </el-form-item>
        </div>

        <el-form-item label="个人简介" prop="bio">
          <el-input
            v-model="form.bio"
            type="textarea"
            :rows="3"
            maxlength="60"
            show-word-limit
            resize="none"
            placeholder="介绍一下自己，例如所在年级、专业或喜欢的物品类型"
          />
        </el-form-item>

        <div class="profile-form__actions">
          <el-button type="primary" :loading="saving" @click="saveProfile">
            {{ saving ? '保存中…' : '保存修改' }}
          </el-button>
          <el-button :icon="RefreshLeft" @click="resetProfile">还原</el-button>
        </div>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.settings-section-title {
  margin-bottom: 22px;
}

.settings-section-title h3 {
  margin: 0;
  color: var(--app-text);
  font-size: 1.08rem;
  font-weight: 800;
  letter-spacing: -0.015em;
}

.settings-section-title p {
  margin: 7px 0 0;
  color: var(--app-text-soft);
  font-size: 0.78rem;
  line-height: 1.65;
}

.profile-layout {
  display: grid;
  grid-template-columns: 222px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.profile-preview {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 22px 18px 19px;
  border: 1px solid var(--app-border);
  border-radius: 18px;
  background:
    radial-gradient(
      circle at 50% 0%,
      color-mix(in srgb, var(--el-color-primary) 12%, transparent),
      transparent 50%
    ),
    var(--app-surface-soft);
  text-align: center;
}

.profile-preview__label {
  color: var(--app-text-muted);
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.profile-preview__avatar {
  width: 82px;
  height: 82px;
  margin: 14px 0 12px;
  padding: 3px;
  border: 1px solid var(--app-border);
  border-radius: 50%;
  background: var(--app-surface);
  box-shadow: var(--app-shadow);
}

.profile-preview__avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.profile-preview strong {
  color: var(--app-text);
  font-size: 0.95rem;
  font-weight: 700;
}

.profile-preview p {
  min-height: 38px;
  margin: 7px 0 14px;
  color: var(--app-text-soft);
  font-size: 0.7rem;
  line-height: 1.65;
}

.profile-preview__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--app-text-muted);
  font-size: 0.66rem;
}

.profile-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.profile-form :deep(.el-form-item__label) {
  color: var(--app-text-soft);
  font-size: 0.78rem;
  font-weight: 600;
}

.avatar-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  width: 100%;
}

.avatar-option {
  position: relative;
  display: flex;
  width: 68px;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 5px 5px 4px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: var(--app-surface);
  color: var(--app-text-soft);
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    transform 0.2s ease;
}

.avatar-option:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, var(--el-color-primary) 35%, var(--app-border));
}

.avatar-option.is-active {
  border-color: var(--el-color-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--el-color-primary) 13%, transparent);
}

.avatar-option img {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.avatar-option__name {
  font-size: 0.63rem;
  font-weight: 600;
}

.avatar-option__check {
  position: absolute;
  top: -5px;
  right: -5px;
  display: grid;
  width: 19px;
  height: 19px;
  place-items: center;
  border-radius: 50%;
  background: var(--el-color-primary);
  color: #ffffff;
  font-size: 0.65rem;
  box-shadow: 0 4px 10px color-mix(in srgb, var(--el-color-primary) 30%, transparent);
}

.profile-form__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 3px;
}

@media (max-width: 800px) {
  .profile-layout {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .profile-preview {
    flex-direction: row;
    flex-wrap: wrap;
    align-items: center;
    text-align: left;
    gap: 6px 12px;
  }

  .profile-preview__label {
    flex-basis: 100%;
  }

  .profile-preview__avatar {
    width: 58px;
    height: 58px;
    margin: 4px 0;
  }

  .profile-preview p {
    flex-basis: 100%;
    min-height: 0;
    margin: 0 0 4px;
  }

  .profile-preview__meta {
    flex-basis: 100%;
    justify-content: flex-start;
  }
}

@media (max-width: 520px) {
  .profile-form__grid {
    grid-template-columns: 1fr;
  }
}
</style>
