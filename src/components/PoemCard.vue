<script setup lang="ts">
import type { Poem } from '../data/poems'

defineProps<{
  poem: Poem
  x: number
  y: number
}>()
</script>

<template>
  <article
    class="poem-card"
    :style="{
      left: `${x}px`,
      top: `${y}px`,
    }"
  >
    <span class="dynasty">{{ poem.dynasty }}</span>
    <h3>{{ poem.title }}</h3>
    <p>{{ poem.author }} · {{ poem.themes.join(' / ') }}</p>
    <small>{{ poem.summary }}</small>
  </article>
</template>

<style scoped>
.poem-card {
  position: fixed;
  z-index: 20;
  width: min(280px, calc(100vw - 32px));
  padding: 14px 16px;
  border: 1px solid rgba(132, 220, 255, 0.34);
  border-radius: 8px;
  background: rgba(6, 13, 30, 0.78);
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.38),
    0 0 28px rgba(85, 214, 255, 0.16);
  backdrop-filter: blur(16px);
  color: #f4fbff;
  pointer-events: none;
  transform: translate(16px, 16px);
}

.dynasty {
  display: inline-flex;
  margin-bottom: 8px;
  color: #7cf7b7;
  font-size: 12px;
  line-height: 1;
}

h3 {
  margin: 0 0 6px;
  color: #ffffff;
  font-size: 18px;
  line-height: 1.2;
  letter-spacing: 0;
}

p,
small {
  display: block;
  margin: 0;
  color: rgba(226, 241, 255, 0.78);
}

p {
  font-size: 13px;
}

small {
  margin-top: 8px;
  font-size: 12px;
  line-height: 1.45;
}
</style>
