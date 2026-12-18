<script setup>
defineProps({
  compact: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div class="brand-logo" :class="{ 'brand-logo--compact': compact }">
    <img class="brand-logo__mark" src="/logo.svg" alt="" />
    <div class="brand-logo__copy">
      <strong>小尘二手</strong>
      <span v-if="!compact">XIAOCHEN MARKET</span>
    </div>
  </div>
</template>

<style scoped>
.brand-logo {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  color: var(--brand-logo-color, var(--app-text));
  line-height: 1;
}

.brand-logo__mark {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  border-radius: 13px;
  box-shadow: 0 10px 24px rgba(10, 51, 38, 0.18);
}

.brand-logo__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
}

.brand-logo__copy strong {
  font-size: 1.06rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  white-space: nowrap;
}

.brand-logo__copy span {
  font-size: 0.54rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  opacity: 0.52;
  white-space: nowrap;
}

.brand-logo--compact {
  gap: 8px;
}

.brand-logo--compact .brand-logo__mark {
  width: 34px;
  height: 34px;
  flex-basis: 34px;
  border-radius: 10px;
}

.brand-logo--compact .brand-logo__copy strong {
  font-size: 0.96rem;
}
</style>
