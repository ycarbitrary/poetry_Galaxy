<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Brain, GitFork, Sparkles } from '@lucide/vue'
import type { Poem } from '../data/poems'
import { getPoemAiAnalysis } from '../api/ai'

const props = defineProps<{
  poem: Poem | null
}>()

const emit = defineEmits<{
  openGraph: []
}>()

const aiText = ref('')
const loading = ref(false)

watch(
  () => props.poem,
  async (poem) => {
    if (!poem) {
      aiText.value = ''
      return
    }

    loading.value = true
    aiText.value = await getPoemAiAnalysis(poem, { poemId: poem.id })
    loading.value = false
  },
  { immediate: true },
)

const contentLines = computed(() => props.poem?.content.split('\n') ?? [])
</script>

<template>
  <aside class="detail-panel" :class="{ empty: !poem }">
    <template v-if="poem">
      <div class="panel-heading">
        <div>
          <span>{{ poem.dynasty }} · {{ poem.year }}</span>
          <h2>{{ poem.title }}</h2>
          <p>{{ poem.author }}</p>
        </div>
        <Sparkles :size="26" aria-hidden="true" />
      </div>

      <section class="poem-body">
        <p v-for="line in contentLines" :key="line">{{ line }}</p>
      </section>

      <section class="meta-section">
        <h3>主题</h3>
        <div class="tag-row">
          <span v-for="theme in poem.themes" :key="theme">{{ theme }}</span>
        </div>
      </section>

      <section class="meta-section">
        <h3>意象</h3>
        <div class="tag-row images">
          <span v-for="image in poem.images" :key="image">{{ image }}</span>
        </div>
      </section>

      <section class="ai-section">
        <div class="ai-heading">
          <Brain :size="18" aria-hidden="true" />
          <h3>AI 解读</h3>
        </div>
        <p>{{ loading ? '生成诗意坐标中...' : aiText }}</p>
      </section>

      <button class="graph-button" type="button" @click="emit('openGraph')" title="查看关系图谱">
        <GitFork :size="18" aria-hidden="true" />
        <span>查看关系图谱</span>
      </button>
    </template>

    <template v-else>
      <div class="empty-state">
        <Sparkles :size="30" aria-hidden="true" />
        <h2>选择一颗诗歌星点</h2>
        <p>星点待唤醒，诗意将在这里展开。</p>
      </div>
    </template>
  </aside>
</template>

<style scoped>
.detail-panel {
  width: min(360px, 100%);
  min-height: 560px;
  padding: 22px;
  border: 1px solid rgba(156, 226, 255, 0.22);
  border-radius: 8px;
  background: linear-gradient(180deg, rgba(10, 20, 42, 0.78), rgba(8, 12, 28, 0.62));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 24px 70px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(20px);
  color: #eaf7ff;
}

.panel-heading {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(132, 220, 255, 0.16);
}

.panel-heading svg {
  color: #7cf7b7;
  filter: drop-shadow(0 0 12px rgba(124, 247, 183, 0.48));
  flex: 0 0 auto;
}

.panel-heading span {
  color: #55d6ff;
  font-size: 12px;
}

h2,
h3,
p {
  margin: 0;
  letter-spacing: 0;
}

h2 {
  margin-top: 6px;
  color: #ffffff;
  font-size: 30px;
  line-height: 1.15;
}

.panel-heading p {
  margin-top: 8px;
  color: rgba(235, 246, 255, 0.72);
}

.poem-body {
  margin: 20px 0;
  padding: 18px 0;
  border-block: 1px solid rgba(132, 220, 255, 0.12);
}

.poem-body p {
  color: #f8fdff;
  font-size: 17px;
  line-height: 1.9;
}

.meta-section {
  margin-top: 16px;
}

.meta-section h3,
.ai-heading h3 {
  color: rgba(235, 246, 255, 0.82);
  font-size: 13px;
  font-weight: 600;
}

.tag-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.tag-row span {
  padding: 6px 10px;
  border: 1px solid rgba(85, 214, 255, 0.3);
  border-radius: 999px;
  background: rgba(85, 214, 255, 0.08);
  color: #aeeeff;
  font-size: 12px;
  line-height: 1;
}

.tag-row.images span {
  border-color: rgba(124, 247, 183, 0.28);
  background: rgba(124, 247, 183, 0.08);
  color: #b8ffd9;
}

.ai-section {
  margin-top: 20px;
  padding: 16px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.045);
}

.ai-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: #ffce73;
}

.ai-section p {
  color: rgba(239, 246, 255, 0.78);
  font-size: 13px;
  line-height: 1.7;
}

.graph-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  min-height: 42px;
  margin-top: 18px;
  border: 1px solid rgba(85, 214, 255, 0.48);
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(85, 214, 255, 0.18), rgba(124, 247, 183, 0.14));
  color: #ffffff;
  cursor: pointer;
  transition:
    border-color 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
}

.graph-button:hover {
  border-color: rgba(124, 247, 183, 0.72);
  box-shadow: 0 0 24px rgba(85, 214, 255, 0.16);
  transform: translateY(-1px);
}

.empty {
  display: grid;
  place-items: center;
}

.empty-state {
  text-align: center;
}

.empty-state svg {
  color: #55d6ff;
}

.empty-state h2 {
  margin-top: 14px;
  font-size: 22px;
}

.empty-state p {
  max-width: 260px;
  margin-top: 10px;
  color: rgba(235, 246, 255, 0.64);
  font-size: 13px;
  line-height: 1.6;
}

@media (max-width: 1180px) {
  .detail-panel {
    width: 100%;
    min-height: auto;
  }
}
</style>
