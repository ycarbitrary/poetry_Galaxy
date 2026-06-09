<script setup lang="ts">
import { computed } from 'vue'
import { Crosshair, Shuffle, SlidersHorizontal, X } from '@lucide/vue'

const props = defineProps<{
  dynasties: string[]
  themes: string[]
  dynasty: string
  theme: string
  roaming: boolean
}>()

const emit = defineEmits<{
  'update:dynasty': [value: string]
  'update:theme': [value: string]
  toggleRoam: []
  clear: []
}>()

const hasFilter = computed(() => Boolean(props.dynasty || props.theme))
</script>

<template>
  <footer class="filter-bar">
    <div class="filter-title">
      <SlidersHorizontal :size="18" aria-hidden="true" />
      <span>筛选</span>
    </div>

    <label>
      <span>朝代</span>
      <select :value="dynasty" @change="emit('update:dynasty', ($event.target as HTMLSelectElement).value)">
        <option value="">全部朝代</option>
        <option v-for="item in dynasties" :key="item" :value="item">{{ item }}</option>
      </select>
    </label>

    <label>
      <span>主题</span>
      <select :value="theme" @change="emit('update:theme', ($event.target as HTMLSelectElement).value)">
        <option value="">全部主题</option>
        <option v-for="item in themes" :key="item" :value="item">{{ item }}</option>
      </select>
    </label>

    <button
      class="icon-button"
      type="button"
      :disabled="!hasFilter"
      @click="emit('clear')"
      title="清除筛选"
    >
      <X :size="18" aria-hidden="true" />
    </button>

    <button class="roam-button" type="button" :class="{ active: roaming }" @click="emit('toggleRoam')" title="随机漫游">
      <Shuffle v-if="!roaming" :size="18" aria-hidden="true" />
      <Crosshair v-else :size="18" aria-hidden="true" />
      <span>{{ roaming ? '停止漫游' : '随机漫游' }}</span>
    </button>
  </footer>
</template>

<style scoped>
.filter-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 72px;
  padding: 12px 18px;
  border: 1px solid rgba(132, 220, 255, 0.18);
  border-radius: 8px;
  background: rgba(7, 16, 36, 0.62);
  backdrop-filter: blur(16px);
}

.filter-title {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #bfefff;
  font-size: 13px;
  font-weight: 700;
}

label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(235, 246, 255, 0.72);
  font-size: 12px;
}

select {
  min-width: 120px;
  height: 38px;
  border: 1px solid rgba(132, 220, 255, 0.24);
  border-radius: 8px;
  background: rgba(5, 12, 28, 0.9);
  color: #eaf7ff;
  outline: none;
  padding: 0 10px;
}

select:focus {
  border-color: rgba(124, 247, 183, 0.58);
  box-shadow: 0 0 0 3px rgba(124, 247, 183, 0.1);
}

button {
  border: 0;
  color: #ffffff;
  cursor: pointer;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(132, 220, 255, 0.22);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
}

.icon-button:disabled {
  cursor: not-allowed;
  opacity: 0.36;
}

.roam-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-width: 126px;
  height: 38px;
  margin-left: auto;
  border: 1px solid rgba(255, 206, 115, 0.38);
  border-radius: 8px;
  background: rgba(255, 206, 115, 0.1);
  transition:
    box-shadow 0.2s,
    border-color 0.2s;
}

.roam-button.active,
.roam-button:hover {
  border-color: rgba(255, 206, 115, 0.7);
  box-shadow: 0 0 20px rgba(255, 206, 115, 0.13);
}

@media (max-width: 780px) {
  .filter-bar {
    align-items: stretch;
    flex-direction: column;
  }

  label,
  select,
  .roam-button {
    width: 100%;
  }

  .icon-button {
    width: 100%;
  }
}
</style>
