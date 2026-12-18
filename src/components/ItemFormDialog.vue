<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  CATEGORY_OPTIONS,
  CONDITION_OPTIONS,
  STATUS_OPTIONS,
  getCoverByCategory
} from '@/constants/market'
import { useMarketStore } from '@/stores/market'
import { useUserStore } from '@/stores/user'
import { formatDate } from '@/utils/format'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  item: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'saved'])

const marketStore = useMarketStore()
const userStore = useUserStore()
const formRef = ref(null)
const submitting = ref(false)

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const isEdit = computed(() => Boolean(props.item))
const coverPreview = computed(() => getCoverByCategory(form.category))

function createDefaultForm() {
  return {
    title: '',
    category: CATEGORY_OPTIONS[0].value,
    condition: '九成新',
    price: null,
    originalPrice: null,
    purchasedAt: formatDate(new Date()),
    status: 'on_sale',
    description: ''
  }
}

const form = reactive(createDefaultForm())

function fillForm(item) {
  Object.assign(form, createDefaultForm())
  if (!item) return
  Object.assign(form, {
    title: item.title ?? '',
    category: item.category ?? CATEGORY_OPTIONS[0].value,
    condition: item.condition ?? '九成新',
    price: item.price ?? null,
    originalPrice: item.originalPrice ?? null,
    purchasedAt: item.purchasedAt ?? formatDate(new Date()),
    status: item.status ?? 'on_sale',
    description: item.description ?? ''
  })
}

function validateOriginalPrice(rule, value, callback) {
  if (value === null || value === undefined || value === '') {
    return callback(new Error('请输入原价'))
  }
  if (!Number.isFinite(Number(value)) || Number(value) < 0) {
    return callback(new Error('请输入正确的原价'))
  }
  if (Number(form.price) > Number(value)) {
    return callback(new Error('原价不能低于现价'))
  }
  callback()
}

const rules = {
  title: [
    { required: true, message: '请输入物品名称', trigger: 'blur' },
    { min: 2, max: 30, message: '物品名称需为 2-30 个字符', trigger: 'blur' }
  ],
  category: [{ required: true, message: '请选择物品分类', trigger: 'change' }],
  condition: [{ required: true, message: '请选择物品成色', trigger: 'change' }],
  price: [
    { required: true, message: '请输入现价', trigger: 'change' },
    {
      type: 'number',
      min: 0.01,
      max: 99999,
      message: '现价需在 0.01-99999 元之间',
      trigger: 'change'
    }
  ],
  originalPrice: [
    { required: true, message: '请输入原价', trigger: 'change' },
    { validator: validateOriginalPrice, trigger: 'change' }
  ],
  purchasedAt: [{ required: true, message: '请选择入手日期', trigger: 'change' }],
  status: [{ required: true, message: '请选择出售状态', trigger: 'change' }],
  description: [
    { required: true, message: '请填写物品描述', trigger: 'blur' },
    { min: 10, max: 300, message: '物品描述需为 10-300 个字符', trigger: 'blur' }
  ]
}

function disableFutureDate(date) {
  return date.getTime() > Date.now()
}

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    fillForm(props.item)
    await nextTick()
    formRef.value?.clearValidate()
  }
)

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const payload = {
      title: form.title.trim(),
      category: form.category,
      condition: form.condition,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice),
      purchasedAt: form.purchasedAt,
      status: form.status,
      description: form.description.trim()
    }

    const saved = isEdit.value
      ? await marketStore.updateItem(props.item.id, payload)
      : await marketStore.createItem(payload)

    ElMessage.success(isEdit.value ? '修改成功，列表已更新' : '发布成功，闲置已上架')
    emit('saved', { mode: isEdit.value ? 'edit' : 'create', item: saved })
    visible.value = false
  } catch {
    // 错误提示由 axios 响应拦截器统一处理。
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    class="item-form-dialog"
    width="min(720px, calc(100vw - 28px))"
    top="6vh"
    :close-on-click-modal="false"
    append-to-body
  >
    <template #header>
      <div class="item-dialog__heading">
        <p>{{ isEdit ? 'EDIT ITEM' : 'NEW ITEM' }}</p>
        <h3>{{ isEdit ? '编辑闲置物品' : '发布闲置物品' }}</h3>
      </div>
    </template>

    <el-form ref="formRef" class="item-form" :model="form" :rules="rules" label-position="top">
      <div class="item-form__grid">
        <el-form-item class="item-form__full" label="物品名称" prop="title">
          <el-input
            v-model="form.title"
            placeholder="例如：高等数学（第七版）上册"
            maxlength="30"
            show-word-limit
            clearable
          />
        </el-form-item>

        <el-form-item label="物品分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
            <el-option
              v-for="category in CATEGORY_OPTIONS"
              :key="category.value"
              :label="category.label"
              :value="category.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="物品成色" prop="condition">
          <el-select v-model="form.condition" placeholder="请选择成色" style="width: 100%">
            <el-option
              v-for="condition in CONDITION_OPTIONS"
              :key="condition"
              :label="condition"
              :value="condition"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="现价（元）" prop="price">
          <el-input-number
            v-model="form.price"
            :min="0.01"
            :max="99999"
            :precision="2"
            :step="1"
            controls-position="right"
            placeholder="0.00"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="原价（元）" prop="originalPrice">
          <el-input-number
            v-model="form.originalPrice"
            :min="0"
            :max="99999"
            :precision="2"
            :step="1"
            controls-position="right"
            placeholder="0.00"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="入手日期" prop="purchasedAt">
          <el-date-picker
            v-model="form.purchasedAt"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY 年 MM 月 DD 日"
            placeholder="请选择入手日期"
            :disabled-date="disableFutureDate"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="出售状态" prop="status">
          <el-radio-group v-model="form.status" class="item-form__status">
            <el-radio-button
              v-for="status in STATUS_OPTIONS"
              :key="status.value"
              :value="status.value"
            >
              {{ status.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item class="item-form__full" label="物品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            maxlength="300"
            show-word-limit
            resize="none"
            placeholder="介绍一下物品的新旧程度、使用情况、交易方式等（10-300 字）"
          />
        </el-form-item>
      </div>

      <div class="item-form__tip">
        <span class="item-form__dot"></span>
        发布人会自动记录为当前登录账号「{{ userStore.displayName }}」，封面会随分类自动匹配。
      </div>
    </el-form>

    <template #footer>
      <div class="item-dialog__footer">
        <span class="item-dialog__cover">
          <img :src="coverPreview" alt="" />
          封面预览
        </span>
        <div class="item-dialog__actions">
          <el-button @click="visible = false">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            {{ submitting ? '提交中…' : isEdit ? '保存修改' : '确认发布' }}
          </el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.item-dialog__heading p {
  margin: 0 0 6px;
  color: var(--el-color-primary);
  font-size: 0.64rem;
  font-weight: 800;
  letter-spacing: 0.18em;
}

.item-dialog__heading h3 {
  margin: 0;
  color: var(--app-text);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.item-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 2px 18px;
}

.item-form__full {
  grid-column: 1 / -1;
}

.item-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.item-form :deep(.el-form-item__label) {
  color: var(--app-text-soft);
  font-size: 0.8rem;
  font-weight: 600;
}

.item-form__status {
  display: flex;
  width: 100%;
}

.item-form__status :deep(.el-radio-button) {
  flex: 1;
}

.item-form__status :deep(.el-radio-button__inner) {
  width: 100%;
  border-radius: 0;
}

.item-form__tip {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: -2px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--brand-soft);
  color: var(--app-text-soft);
  font-size: 0.72rem;
  line-height: 1.55;
}

.item-form__dot {
  width: 6px;
  height: 6px;
  flex: 0 0 6px;
  margin-top: 5px;
  border-radius: 50%;
  background: var(--el-color-primary);
}

.item-dialog__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.item-dialog__cover {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--app-text-muted);
  font-size: 0.7rem;
}

.item-dialog__cover img {
  width: 46px;
  height: 32px;
  border-radius: 7px;
  object-fit: cover;
}

.item-dialog__actions {
  display: flex;
  gap: 4px;
}

@media (max-width: 560px) {
  .item-form__grid {
    grid-template-columns: 1fr;
  }

  .item-form__full {
    grid-column: auto;
  }

  .item-dialog__footer {
    flex-direction: column;
    align-items: stretch;
  }

  .item-dialog__actions {
    justify-content: flex-end;
  }
}
</style>
