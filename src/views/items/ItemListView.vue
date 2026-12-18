<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, EditPen, Plus, RefreshLeft, Search, View } from '@element-plus/icons-vue'
import ItemFormDialog from '@/components/ItemFormDialog.vue'
import PageHeader from '@/components/PageHeader.vue'
import {
  CATEGORY_OPTIONS,
  CATEGORY_VALUES,
  PAGE_SIZES,
  STATUS_OPTIONS,
  getCategoryMeta
} from '@/constants/market'
import { useMarketStore } from '@/stores/market'
import { formatCurrency, formatDate } from '@/utils/format'

const DEFAULT_PAGE_SIZE = 8
const DEFAULT_SORT = 'createdAt'
const SORTABLE_FIELDS = ['price', 'createdAt']

const route = useRoute()
const router = useRouter()
const marketStore = useMarketStore()

const dialogVisible = ref(false)
const editingItem = ref(null)
const tableKey = ref(0)

function readQueryValue(value) {
  return Array.isArray(value) ? value[0] : value
}

function readNumber(value, fallback) {
  const parsed = Number(readQueryValue(value))
  return Number.isFinite(parsed) ? parsed : fallback
}

function createQueryFromRoute() {
  const rawPage = readNumber(route.query.page, 1)
  const rawPageSize = readNumber(route.query.pageSize, DEFAULT_PAGE_SIZE)
  const category = readQueryValue(route.query.category)
  const status = readQueryValue(route.query.status)
  const sortBy = readQueryValue(route.query.sortBy)
  const order = readQueryValue(route.query.order)

  return {
    keyword: String(readQueryValue(route.query.keyword) || ''),
    category: CATEGORY_VALUES.includes(category) ? category : '',
    status: STATUS_OPTIONS.some((item) => item.value === status) ? status : '',
    page: Math.max(1, Math.trunc(rawPage)),
    pageSize: PAGE_SIZES.includes(rawPageSize) ? rawPageSize : DEFAULT_PAGE_SIZE,
    sortBy: SORTABLE_FIELDS.includes(sortBy) ? sortBy : DEFAULT_SORT,
    order: order === 'asc' ? 'asc' : 'desc'
  }
}

const query = reactive(createQueryFromRoute())
const keywordInput = ref(query.keyword)

const defaultSort = computed(() => ({
  prop: query.sortBy,
  order: query.order === 'asc' ? 'ascending' : 'descending'
}))

const totalPages = computed(() => Math.max(1, Math.ceil(marketStore.total / query.pageSize)))

const hasActiveFilters = computed(
  () => Boolean(query.keyword) || Boolean(query.category) || Boolean(query.status)
)

function buildParams() {
  return {
    keyword: query.keyword.trim(),
    category: query.category,
    status: query.status,
    page: query.page,
    pageSize: query.pageSize,
    sortBy: query.sortBy,
    order: query.order
  }
}

function buildUrlQuery() {
  const nextQuery = {}
  if (query.keyword.trim()) nextQuery.keyword = query.keyword.trim()
  if (query.category) nextQuery.category = query.category
  if (query.status) nextQuery.status = query.status
  if (query.page > 1) nextQuery.page = String(query.page)
  if (query.pageSize !== DEFAULT_PAGE_SIZE) nextQuery.pageSize = String(query.pageSize)
  if (query.sortBy !== DEFAULT_SORT) nextQuery.sortBy = query.sortBy
  if (query.order !== 'desc') nextQuery.order = query.order
  return nextQuery
}

function syncUrl() {
  router.replace({ path: '/items', query: buildUrlQuery() }).catch(() => {})
}

async function loadItems() {
  try {
    await marketStore.fetchItems(buildParams())
  } catch {
    // 错误提示由 axios 响应拦截器统一处理。
  }
}

async function runQuery() {
  syncUrl()
  await loadItems()
}

function handleSearch() {
  query.keyword = keywordInput.value.trim()
  query.page = 1
  runQuery()
}

function handleKeywordClear() {
  keywordInput.value = ''
  query.keyword = ''
  query.page = 1
  runQuery()
}

function handleFilterChange() {
  query.page = 1
  runQuery()
}

function handleSortChange({ prop, order }) {
  if (!order || !SORTABLE_FIELDS.includes(prop)) {
    query.sortBy = DEFAULT_SORT
    query.order = 'desc'
    query.page = 1
    tableKey.value += 1
    runQuery()
    return
  }

  query.sortBy = prop
  query.order = order === 'ascending' ? 'asc' : 'desc'
  query.page = 1
  runQuery()
}

function handlePageChange(page) {
  query.page = page
  runQuery()
}

function handleSizeChange(pageSize) {
  query.pageSize = pageSize
  query.page = 1
  runQuery()
}

function handleReset() {
  keywordInput.value = ''
  Object.assign(query, {
    keyword: '',
    category: '',
    status: '',
    page: 1,
    sortBy: DEFAULT_SORT,
    order: 'desc'
  })
  tableKey.value += 1
  runQuery()
}

function openCreate() {
  editingItem.value = null
  dialogVisible.value = true
}

function openEdit(item) {
  editingItem.value = { ...item }
  dialogVisible.value = true
}

function handleSaved({ mode }) {
  if (mode === 'create') {
    // 新发布的物品按时间倒序展示在第一页，重置筛选以确保能立刻看到。
    keywordInput.value = ''
    Object.assign(query, {
      keyword: '',
      category: '',
      status: '',
      page: 1,
      sortBy: DEFAULT_SORT,
      order: 'desc'
    })
    tableKey.value += 1
  }
  runQuery()
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除「${row.title}」吗？删除后将无法恢复。`, '删除闲置', {
      type: 'warning',
      confirmButtonText: '确认删除',
      cancelButtonText: '取消',
      confirmButtonClass: 'el-button--danger'
    })
  } catch {
    return
  }

  try {
    await marketStore.deleteItem(row.id)
    ElMessage.success('删除成功')
    if (marketStore.items.length === 0 && query.page > 1) {
      query.page -= 1
    }
    runQuery()
  } catch {
    // 错误提示由 axios 响应拦截器统一处理。
  }
}

onMounted(async () => {
  const shouldOpenCreate = route.query.create === '1'
  await runQuery()
  if (shouldOpenCreate) openCreate()
})

watch(
  () => route.query.create,
  async (value) => {
    if (value !== '1') return
    openCreate()
    await nextTick()
    syncUrl()
  }
)
</script>

<template>
  <div class="item-list-view">
    <PageHeader
      eyebrow="MARKET / 闲置广场"
      title="闲置广场"
      description="搜索、筛选并管理校园里的闲置好物，支持按价格或发布时间排序与实时刷新。"
    >
      <el-button type="primary" round :icon="Plus" @click="openCreate">发布闲置</el-button>
    </PageHeader>

    <section class="panel list-panel">
      <div class="filter-bar">
        <el-input
          v-model="keywordInput"
          class="filter-bar__search"
          placeholder="搜索物品名称、描述或卖家"
          clearable
          :prefix-icon="Search"
          @keyup.enter="handleSearch"
          @clear="handleKeywordClear"
        />

        <el-select
          v-model="query.category"
          class="filter-select"
          placeholder="全部分类"
          clearable
          @change="handleFilterChange"
        >
          <el-option
            v-for="category in CATEGORY_OPTIONS"
            :key="category.value"
            :label="category.label"
            :value="category.value"
          />
        </el-select>

        <el-select
          v-model="query.status"
          class="filter-select"
          placeholder="全部状态"
          clearable
          @change="handleFilterChange"
        >
          <el-option
            v-for="status in STATUS_OPTIONS"
            :key="status.value"
            :label="status.label"
            :value="status.value"
          />
        </el-select>

        <div class="filter-bar__actions">
          <el-button type="primary" plain :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="RefreshLeft" @click="handleReset">重置</el-button>
        </div>
      </div>

      <div class="table-wrap desktop-list">
        <el-table
          :key="tableKey"
          v-loading="marketStore.loading"
          class="items-table"
          :data="marketStore.items"
          :default-sort="defaultSort"
          row-key="id"
          element-loading-text="正在加载闲置..."
          @sort-change="handleSortChange"
        >
          <el-table-column label="物品信息" min-width="300">
            <template #default="{ row }">
              <div class="item-cell">
                <img :src="row.cover" :alt="row.title" class="item-cell__cover" />
                <div class="item-cell__text">
                  <router-link :to="`/items/${row.id}`" class="item-cell__title">
                    {{ row.title }}
                  </router-link>
                  <p>{{ row.description }}</p>
                  <span>{{ row.condition }} · {{ row.views }} 次浏览</span>
                </div>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="分类" width="110">
            <template #default="{ row }">
              <span
                class="category-chip"
                :style="{ '--category-color': getCategoryMeta(row.category).color }"
              >
                <i></i>
                {{ row.category }}
              </span>
            </template>
          </el-table-column>

          <el-table-column prop="price" label="现价" width="124" sortable="custom">
            <template #default="{ row }">
              <div class="price-cell">
                <strong>{{ formatCurrency(row.price) }}</strong>
                <span>{{ formatCurrency(row.originalPrice) }}</span>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="状态" width="92">
            <template #default="{ row }">
              <el-tag
                :type="row.status === 'on_sale' ? 'success' : 'info'"
                effect="light"
                round
                size="small"
              >
                {{ row.status === 'on_sale' ? '在售' : '已售出' }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="createdAt" label="发布时间" width="152" sortable="custom">
            <template #default="{ row }">
              <div class="date-cell">
                <span>{{ formatDate(row.createdAt) }}</span>
                <small>{{ formatDate(row.createdAt, true).split(' ')[1] }}</small>
              </div>
            </template>
          </el-table-column>

          <el-table-column label="操作" width="196" class-name="actions-column">
            <template #default="{ row }">
              <div class="table-actions">
                <el-button
                  link
                  type="primary"
                  :icon="View"
                  @click="router.push(`/items/${row.id}`)"
                >
                  详情
                </el-button>
                <el-button link type="primary" :icon="EditPen" @click="openEdit(row)">
                  编辑
                </el-button>
                <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>

          <template #empty>
            <div class="table-empty">
              <el-empty
                :image-size="108"
                :description="
                  hasActiveFilters ? '没有找到符合条件的闲置，换个关键词试试' : '闲置广场还是空的'
                "
              >
                <el-button v-if="hasActiveFilters" round @click="handleReset">清空筛选</el-button>
                <el-button v-else type="primary" round :icon="Plus" @click="openCreate">
                  发布第一件闲置
                </el-button>
              </el-empty>
            </div>
          </template>
        </el-table>
      </div>

      <div v-loading="marketStore.loading" class="mobile-item-list mobile-only">
        <template v-if="marketStore.items.length">
          <article v-for="row in marketStore.items" :key="row.id" class="mobile-item">
            <div class="mobile-item__info">
              <router-link :to="`/items/${row.id}`" class="mobile-item__cover">
                <img :src="row.cover" :alt="row.title" />
              </router-link>
              <div class="mobile-item__body">
                <router-link :to="`/items/${row.id}`" class="mobile-item__title">
                  {{ row.title }}
                </router-link>
                <div class="mobile-item__meta">
                  <span
                    class="category-chip"
                    :style="{ '--category-color': getCategoryMeta(row.category).color }"
                  >
                    <i></i>
                    {{ row.category }}
                  </span>
                  <el-tag
                    :type="row.status === 'on_sale' ? 'success' : 'info'"
                    effect="light"
                    round
                    size="small"
                  >
                    {{ row.status === 'on_sale' ? '在售' : '已售出' }}
                  </el-tag>
                </div>
                <div class="mobile-item__price">
                  <strong>{{ formatCurrency(row.price) }}</strong>
                  <span>{{ formatCurrency(row.originalPrice) }}</span>
                </div>
              </div>
            </div>
            <p class="mobile-item__desc">{{ row.description }}</p>
            <div class="mobile-item__footer">
              <span>{{ row.condition }} · {{ row.views }} 次浏览</span>
              <div class="mobile-item__actions">
                <el-button
                  link
                  type="primary"
                  :icon="View"
                  @click="router.push(`/items/${row.id}`)"
                >
                  详情
                </el-button>
                <el-button link type="primary" :icon="EditPen" @click="openEdit(row)">
                  编辑
                </el-button>
                <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">
                  删除
                </el-button>
              </div>
            </div>
          </article>
        </template>
        <div v-else class="mobile-empty">
          <el-empty
            :image-size="98"
            :description="
              hasActiveFilters ? '没有找到符合条件的闲置，换个关键词试试' : '闲置广场还是空的'
            "
          >
            <el-button v-if="hasActiveFilters" round @click="handleReset">清空筛选</el-button>
            <el-button v-else type="primary" round :icon="Plus" @click="openCreate">
              发布第一件闲置
            </el-button>
          </el-empty>
        </div>
      </div>

      <footer class="list-footer">
        <span class="list-footer__summary">
          共
          <strong>{{ marketStore.total }}</strong>
          件闲置 · 第 {{ query.page }} / {{ totalPages }} 页
        </span>
        <el-pagination
          :current-page="query.page"
          :page-size="query.pageSize"
          :page-sizes="PAGE_SIZES"
          :total="marketStore.total"
          :pager-count="5"
          background
          layout="sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </footer>
    </section>

    <ItemFormDialog v-model="dialogVisible" :item="editingItem" @saved="handleSaved" />
  </div>
</template>

<style scoped>
.list-panel {
  overflow: hidden;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 18px 22px;
  border-bottom: 1px solid var(--app-border);
  background: var(--app-surface);
}

.filter-bar__search {
  flex: 1 1 260px;
  max-width: 370px;
}

.filter-select {
  width: 132px;
  flex: 0 0 132px;
}

.filter-bar__actions {
  display: flex;
  align-items: center;
  gap: 0;
}

.table-wrap {
  width: 100%;
  min-height: 300px;
}

.mobile-only {
  display: none;
}

.items-table {
  width: 100%;
}

.item-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.item-cell__cover {
  width: 64px;
  height: 50px;
  flex: 0 0 64px;
  border-radius: 11px;
  object-fit: cover;
  background: var(--app-surface-soft);
}

.item-cell__text {
  min-width: 0;
}

.item-cell__title {
  display: block;
  overflow: hidden;
  color: var(--app-text);
  font-size: 0.86rem;
  font-weight: 700;
  letter-spacing: -0.005em;
  line-height: 1.4;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-cell__title:hover {
  color: var(--el-color-primary);
}

.item-cell__text p {
  overflow: hidden;
  margin: 3px 0 2px;
  color: var(--app-text-soft);
  font-size: 0.7rem;
  line-height: 1.5;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-cell__text span {
  color: var(--app-text-muted);
  font-size: 0.66rem;
  line-height: 1.4;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--category-color) 11%, transparent);
  color: var(--category-color);
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
}

.category-chip i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--category-color);
}

.price-cell {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.price-cell strong {
  color: var(--app-text);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.price-cell span {
  color: var(--app-text-muted);
  font-size: 0.67rem;
  text-decoration: line-through;
}

.date-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  color: var(--app-text-soft);
  font-size: 0.75rem;
}

.date-cell small {
  color: var(--app-text-muted);
  font-size: 0.65rem;
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 0;
}

.table-actions :deep(.el-button) {
  margin-left: 0;
  padding: 4px 5px;
  font-size: 0.74rem;
  gap: 3px;
}

.table-actions :deep(.el-button .el-icon) {
  margin-right: 2px;
}

.items-table :deep(.actions-column .cell) {
  padding: 0 8px;
}

.table-empty {
  padding: 24px 0 32px;
}

.mobile-item-list {
  min-height: 280px;
  padding: 0 14px;
}

.mobile-item {
  padding: 18px 0 15px;
  border-bottom: 1px solid var(--app-border);
}

.mobile-item:last-child {
  border-bottom: none;
}

.mobile-item__info {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.mobile-item__cover {
  flex: 0 0 86px;
  overflow: hidden;
  border-radius: 13px;
}

.mobile-item__cover img {
  display: block;
  width: 86px;
  height: 68px;
  object-fit: cover;
}

.mobile-item__body {
  min-width: 0;
  flex: 1;
}

.mobile-item__title {
  display: -webkit-box;
  overflow: hidden;
  color: var(--app-text);
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.4;
  text-decoration: none;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.mobile-item__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
}

.mobile-item__meta .category-chip {
  padding: 4px 7px;
  font-size: 0.63rem;
}

.mobile-item__price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 7px;
}

.mobile-item__price strong {
  color: var(--el-color-primary);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: 1.05rem;
  font-weight: 700;
}

.mobile-item__price span {
  color: var(--app-text-muted);
  font-size: 0.68rem;
  text-decoration: line-through;
}

.mobile-item__desc {
  display: -webkit-box;
  overflow: hidden;
  margin: 11px 0 0;
  color: var(--app-text-soft);
  font-size: 0.73rem;
  line-height: 1.65;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.mobile-item__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 10px;
  color: var(--app-text-muted);
  font-size: 0.66rem;
}

.mobile-item__actions {
  display: flex;
  align-items: center;
}

.mobile-item__actions :deep(.el-button) {
  margin-left: 0;
  padding: 4px 6px;
  font-size: 0.72rem;
}

.mobile-empty {
  padding: 28px 0 30px;
}

.list-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 17px 22px 20px;
  border-top: 1px solid var(--app-border);
}

.list-footer__summary {
  color: var(--app-text-muted);
  font-size: 0.73rem;
}

.list-footer__summary strong {
  color: var(--el-color-primary);
  font-weight: 700;
}

.list-footer :deep(.el-pagination) {
  flex-wrap: wrap;
  row-gap: 8px;
}

/* 表格空状态不被加载遮罩影响布局 */
.list-panel :deep(.el-loading-mask) {
  background-color: color-mix(in srgb, var(--app-surface) 76%, transparent);
}

@media (max-width: 760px) {
  .desktop-list {
    display: none;
  }

  .mobile-only {
    display: block;
  }

  .filter-bar {
    padding: 15px 14px;
  }

  .filter-bar__search {
    max-width: none;
    flex-basis: 100%;
  }

  .filter-select {
    width: auto;
    flex: 1 1 130px;
  }

  .filter-bar__actions {
    flex: 1 1 100%;
  }

  .filter-bar__actions .el-button {
    flex: 1;
  }

  .list-footer {
    flex-direction: column;
    align-items: stretch;
    padding: 15px 14px 18px;
  }

  .list-footer :deep(.el-pagination) {
    justify-content: center;
  }

  .list-footer :deep(.el-pagination__sizes),
  .list-footer :deep(.el-pagination__jump) {
    display: none;
  }
}
</style>
