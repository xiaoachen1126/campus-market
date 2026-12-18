<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    default: 0
  },
  prefix: {
    type: String,
    default: ''
  },
  suffix: {
    type: String,
    default: ''
  },
  hint: {
    type: String,
    default: ''
  },
  icon: {
    type: Object,
    default: null
  },
  tone: {
    type: String,
    default: 'green'
  }
})
</script>

<template>
  <article class="stat-card panel" :class="`stat-card--${tone}`">
    <div class="stat-card__top">
      <span class="stat-card__label">{{ label }}</span>
      <span v-if="icon" class="stat-card__icon">
        <el-icon><component :is="icon" /></el-icon>
      </span>
    </div>
    <div class="stat-card__value">
      <span v-if="prefix" class="stat-card__prefix">{{ prefix }}</span>
      <span>{{ value }}</span>
      <small v-if="suffix">{{ suffix }}</small>
    </div>
    <p v-if="hint" class="stat-card__hint">{{ hint }}</p>
  </article>
</template>

<style scoped>
.stat-card {
  --tone: var(--el-color-primary);
  position: relative;
  overflow: hidden;
  min-height: 162px;
  padding: 21px 22px 19px;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;
}

.stat-card::after {
  position: absolute;
  right: -22px;
  bottom: -46px;
  width: 132px;
  height: 132px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--tone) 11%, transparent);
  content: '';
  pointer-events: none;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--tone) 28%, var(--app-border));
  box-shadow: var(--app-shadow-lg);
}

.stat-card--green {
  --tone: #2f8f6b;
}

.stat-card--blue {
  --tone: #4f74c9;
}

.stat-card--amber {
  --tone: #d28a38;
}

.stat-card--rose {
  --tone: #c36886;
}

.stat-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.stat-card__label {
  color: var(--app-text-soft);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.stat-card__icon {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 38px;
  place-items: center;
  border-radius: 13px;
  background: color-mix(in srgb, var(--tone) 13%, transparent);
  color: var(--tone);
  font-size: 1.15rem;
}

.stat-card__value {
  display: flex;
  align-items: baseline;
  gap: 3px;
  margin-top: 18px;
  color: var(--app-text);
  font-family: 'DIN Alternate', 'Bahnschrift', 'Microsoft YaHei', sans-serif;
  font-size: clamp(1.8rem, 3vw, 2.25rem);
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1;
}

.stat-card__prefix {
  margin-right: 3px;
  font-size: 1rem;
  font-weight: 600;
}

.stat-card__value small {
  margin-left: 4px;
  color: var(--app-text-soft);
  font-family: inherit;
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0;
}

.stat-card__hint {
  position: relative;
  z-index: 1;
  margin: 12px 0 0;
  color: var(--app-text-soft);
  font-size: 0.75rem;
  line-height: 1.5;
}
</style>
