<script setup>
import BrandLogo from '@/components/BrandLogo.vue'
import { formatCurrency } from '@/utils/format'
import { assetUrl } from '@/utils/asset'

const showcaseItems = [
  {
    image: assetUrl('/covers/books.svg'),
    title: '高等数学（第七版）',
    price: 18,
    className: 'auth-card--one'
  },
  {
    image: assetUrl('/covers/digital.svg'),
    title: '降噪头戴耳机',
    price: 320,
    className: 'auth-card--two'
  },
  {
    image: assetUrl('/covers/daily.svg'),
    title: '宿舍护眼台灯',
    price: 45,
    className: 'auth-card--three'
  }
]
</script>

<template>
  <div class="auth-shell">
    <section class="auth-showcase">
      <div class="auth-showcase__orb auth-showcase__orb--top" aria-hidden="true"></div>
      <div class="auth-showcase__orb auth-showcase__orb--bottom" aria-hidden="true"></div>
      <div class="auth-showcase__mesh" aria-hidden="true"></div>

      <header class="auth-showcase__brand">
        <BrandLogo />
        <span class="auth-showcase__pill">
          <span class="auth-showcase__dot"></span>
          校园闲置循环
        </span>
      </header>

      <div class="auth-showcase__content">
        <div class="auth-showcase__copy">
          <p class="auth-showcase__eyebrow">CAMPUS CIRCULAR MARKET</p>
          <h1>
            让闲置，
            <br />
            <span>在校园里继续生长。</span>
          </h1>
          <p class="auth-showcase__lead">
            一本旧教材、一盏台灯、一把球拍，都可能是另一位同学刚好需要的东西。让好物在校园里多走一程。
          </p>
        </div>

        <div class="auth-collage" aria-hidden="true">
          <div
            v-for="item in showcaseItems"
            :key="item.title"
            class="auth-card"
            :class="item.className"
          >
            <img :src="item.image" alt="" />
            <div class="auth-card__meta">
              <span>{{ item.title }}</span>
              <strong>{{ formatCurrency(item.price) }}</strong>
            </div>
          </div>
          <div class="auth-seal">
            <span class="auth-seal__number">26</span>
            <span class="auth-seal__label">
              件闲置
              <br />
              正在等待新主人
            </span>
          </div>
        </div>
      </div>

      <footer class="auth-showcase__footer">
        <span>Vue 3 · Vite · Pinia · Element Plus</span>
        <span>2026 课程设计</span>
      </footer>
    </section>

    <section class="auth-panel">
      <div class="auth-panel__mobile-brand">
        <BrandLogo />
      </div>
      <div class="auth-panel__inner">
        <slot />
      </div>
      <p class="auth-panel__footer">小尘二手 · 让每件物品多一次被需要的机会</p>
    </section>
  </div>
</template>

<style scoped>
.auth-shell {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(440px, 0.85fr);
  min-height: 100vh;
  background: var(--app-bg);
}

.auth-showcase {
  --brand-logo-color: #ffffff;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow: hidden;
  padding: 36px clamp(32px, 5vw, 76px) 28px;
  color: #ffffff;
  background:
    radial-gradient(circle at 85% 15%, rgba(226, 168, 89, 0.24), transparent 29%),
    linear-gradient(135deg, #11372c 0%, #1b4c3b 48%, #236049 100%);
}

.auth-showcase__orb {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.auth-showcase__orb--top {
  top: -190px;
  right: -150px;
  width: 520px;
  height: 520px;
  border: 1px solid rgba(255, 255, 255, 0.11);
  background: radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.12), transparent 68%);
}

.auth-showcase__orb--bottom {
  bottom: -260px;
  left: -150px;
  width: 560px;
  height: 560px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: radial-gradient(circle at 50% 40%, rgba(90, 160, 123, 0.3), transparent 67%);
}

.auth-showcase__mesh {
  position: absolute;
  inset: 0;
  opacity: 0.23;
  background-image: radial-gradient(rgba(255, 255, 255, 0.45) 1px, transparent 1.2px);
  background-size: 26px 26px;
  mask-image: linear-gradient(140deg, rgba(0, 0, 0, 0.95), transparent 62%);
  pointer-events: none;
}

.auth-showcase__brand,
.auth-showcase__content,
.auth-showcase__footer {
  position: relative;
  z-index: 1;
}

.auth-showcase__brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}

.auth-showcase__pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.71rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  backdrop-filter: blur(10px);
  white-space: nowrap;
}

.auth-showcase__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #e7b86e;
  box-shadow: 0 0 0 4px rgba(231, 184, 110, 0.16);
}

.auth-showcase__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: clamp(28px, 5vh, 46px);
  padding: 44px 0 30px;
}

.auth-showcase__eyebrow {
  margin: 0 0 16px;
  color: #e7c280;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.25em;
}

.auth-showcase__copy h1 {
  margin: 0;
  font-size: clamp(2.25rem, 3.9vw, 3.7rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.18;
}

.auth-showcase__copy h1 span {
  color: #f2d59e;
}

.auth-showcase__lead {
  max-width: 480px;
  margin: 22px 0 0;
  color: rgba(255, 255, 255, 0.68);
  font-size: 0.93rem;
  line-height: 1.9;
}

.auth-collage {
  position: relative;
  display: flex;
  align-items: flex-end;
  width: 100%;
  max-width: 100%;
  height: 230px;
  padding-left: 4px;
}

.auth-card {
  position: relative;
  flex: 0 0 clamp(144px, 11.5vw, 172px);
  padding: 10px 10px 11px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 18px;
  background: #f8f2e4;
  color: #23362f;
  box-shadow: 0 22px 44px rgba(4, 25, 18, 0.28);
  transform-origin: bottom center;
}

.auth-card img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 11;
  border-radius: 12px;
  object-fit: cover;
}

.auth-card__meta {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 9px 3px 0;
}

.auth-card__meta span {
  overflow: hidden;
  color: #4a5c55;
  font-size: 0.63rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.auth-card__meta strong {
  color: #1f6f54;
  font-family: 'DIN Alternate', 'Bahnschrift', sans-serif;
  font-size: 1rem;
}

.auth-card--one {
  z-index: 3;
  transform: translateY(6px) rotate(-5deg);
}

.auth-card--two {
  z-index: 2;
  margin-left: -22px;
  transform: translateY(28px) rotate(3deg);
}

.auth-card--three {
  z-index: 1;
  margin-left: -20px;
  transform: translateY(4px) rotate(9deg);
}

.auth-seal {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: 18px;
  padding: 13px 18px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 18px;
  background: rgba(8, 36, 27, 0.36);
  color: #ffffff;
  backdrop-filter: blur(12px);
  transform: translateY(-18px) rotate(-2deg);
  white-space: nowrap;
}

.auth-seal__number {
  color: #f1cf93;
  font-family: 'DIN Alternate', 'Bahnschrift', sans-serif;
  font-size: 1.9rem;
  font-weight: 700;
}

.auth-seal__label {
  color: rgba(255, 255, 255, 0.66);
  font-size: 0.66rem;
  line-height: 1.6;
  white-space: nowrap;
}

.auth-showcase__footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 20px;
  color: rgba(255, 255, 255, 0.4);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
}

.auth-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 100vh;
  padding: 38px clamp(24px, 5vw, 70px) 26px;
  background:
    radial-gradient(
      circle at 90% 4%,
      color-mix(in srgb, var(--el-color-primary) 12%, transparent),
      transparent 28%
    ),
    var(--app-bg);
}

.auth-panel__mobile-brand {
  display: none;
  margin-bottom: 28px;
}

.auth-panel__inner {
  width: 100%;
  max-width: 400px;
  margin: 0 auto;
}

.auth-panel__footer {
  margin: 42px 0 0;
  color: var(--app-text-muted);
  font-size: 0.7rem;
  letter-spacing: 0.02em;
  text-align: center;
}

@media (max-width: 1240px) {
  .auth-collage {
    height: 200px;
  }

  .auth-card {
    flex-basis: 146px;
  }

  .auth-seal {
    display: none;
  }

  .auth-card--two {
    margin-left: -16px;
  }

  .auth-card--three {
    margin-left: -14px;
  }
}

@media (max-width: 980px) {
  .auth-shell {
    display: block;
  }

  .auth-showcase {
    display: none;
  }

  .auth-panel {
    min-height: 100vh;
    padding-top: 34px;
  }

  .auth-panel__mobile-brand {
    display: block;
  }
}

@media (max-width: 520px) {
  .auth-panel {
    padding: 26px 20px 22px;
  }

  .auth-panel__footer {
    margin-top: 30px;
  }
}
</style>
