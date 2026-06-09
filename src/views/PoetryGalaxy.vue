<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Search, Stars } from '@lucide/vue'
import FilterBar from '../components/FilterBar.vue'
import PoemCard from '../components/PoemCard.vue'
import PoemDetailPanel from '../components/PoemDetailPanel.vue'
import PoemGraphModal from '../components/PoemGraphModal.vue'
import PoetrySphere from '../components/PoetrySphere.vue'
import StarBackground from '../components/StarBackground.vue'
import { dynastyColors, poems, type Poem } from '../data/poems'
import { buildPoemRelations, matchesPoem } from '../utils/poemRelation'

type SphereInstance = InstanceType<typeof PoetrySphere>

const relations = buildPoemRelations(poems)
const searchQuery = ref('')
const selectedDynasty = ref('')
const selectedTheme = ref('')
const selectedPoem = ref<Poem | null>(poems[0])
const hoverCard = ref<{ poem: Poem; x: number; y: number } | null>(null)
const graphVisible = ref(false)
const roaming = ref(false)
const sphereRef = ref<SphereInstance | null>(null)
let roamTimer = 0

const dynasties = computed(() => Array.from(new Set(poems.map((poem) => poem.dynasty))))
const themes = computed(() => Array.from(new Set(poems.flatMap((poem) => poem.themes))).sort((a, b) => a.localeCompare(b, 'zh-Hans-CN')))

const visiblePoems = computed(() =>
  poems.filter((poem) => {
    const bySearch = matchesPoem(poem, searchQuery.value)
    const byDynasty = selectedDynasty.value ? poem.dynasty === selectedDynasty.value : true
    const byTheme = selectedTheme.value ? poem.themes.includes(selectedTheme.value) : true
    return bySearch && byDynasty && byTheme
  }),
)

const hasQuery = computed(() => Boolean(searchQuery.value.trim() || selectedDynasty.value || selectedTheme.value))
const highlightedIds = computed(() =>
  hasQuery.value ? new Set(visiblePoems.value.map((poem) => poem.id)) : new Set<string>(),
)

const selectedColor = computed(() => (selectedPoem.value ? dynastyColors[selectedPoem.value.dynasty] : '#55d6ff'))

function selectPoem(poem: Poem) {
  selectedPoem.value = poem
}

async function focusPoem(poem: Poem) {
  selectPoem(poem)
  await nextTick()
  sphereRef.value?.focusPoem(poem.id)
}

function pickRandomPoem() {
  const pool = visiblePoems.value.length > 0 ? visiblePoems.value : poems
  const next = pool[Math.floor(Math.random() * pool.length)]
  void focusPoem(next)
}

function stopRoaming() {
  roaming.value = false
  window.clearInterval(roamTimer)
  roamTimer = 0
}

function toggleRoaming() {
  if (roaming.value) {
    stopRoaming()
    return
  }

  roaming.value = true
  pickRandomPoem()
  roamTimer = window.setInterval(pickRandomPoem, 4200)
}

function clearFilters() {
  selectedDynasty.value = ''
  selectedTheme.value = ''
}

watch(
  () => visiblePoems.value.map((poem) => poem.id).join(','),
  () => {
    if (roaming.value) pickRandomPoem()
  },
)

onBeforeUnmount(stopRoaming)
</script>

<template>
  <StarBackground />

  <main class="galaxy-page">
    <header class="topbar">
      <div class="brand">
        <Stars :size="28" aria-hidden="true" />
        <div>
          <h1>Poetry Galaxy 诗歌星河</h1>
          <p>3D Poem Knowledge Universe</p>
        </div>
      </div>

      <label class="search-box">
        <Search :size="18" aria-hidden="true" />
        <input v-model="searchQuery" type="search" placeholder="搜索诗名、作者、朝代、主题、意象" />
      </label>
    </header>

    <section class="stats-strip" aria-label="诗歌统计">
      <div>
        <strong>{{ poems.length }}</strong>
        <span>诗歌节点</span>
      </div>
      <div>
        <strong>{{ relations.length }}</strong>
        <span>关系线</span>
      </div>
      <div>
        <strong>{{ visiblePoems.length }}</strong>
        <span>当前匹配</span>
      </div>
      <div class="active-signal" :style="{ '--signal-color': selectedColor }">
        <strong>{{ selectedPoem?.dynasty ?? '未选中' }}</strong>
        <span>{{ selectedPoem?.title ?? '星点待选' }}</span>
      </div>
    </section>

    <section class="workspace">
      <div class="sphere-shell">
        <PoetrySphere
          ref="sphereRef"
          :poems="poems"
          :relations="relations"
          :selected-id="selectedPoem?.id"
          :highlighted-ids="highlightedIds"
          @hover="hoverCard = $event"
          @select="focusPoem"
        />
      </div>

      <PoemDetailPanel :poem="selectedPoem" @open-graph="graphVisible = true" />
    </section>

    <FilterBar
      v-model:dynasty="selectedDynasty"
      v-model:theme="selectedTheme"
      :dynasties="dynasties"
      :themes="themes"
      :roaming="roaming"
      @toggle-roam="toggleRoaming"
      @clear="clearFilters"
    />
  </main>

  <PoemCard v-if="hoverCard" :poem="hoverCard.poem" :x="hoverCard.x" :y="hoverCard.y" />
  <PoemGraphModal
    :visible="graphVisible"
    :poem="selectedPoem"
    :poems="poems"
    :relations="relations"
    @close="graphVisible = false"
  />
</template>

<style scoped>
.galaxy-page {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: min(1500px, calc(100vw - 32px));
  min-height: 100vh;
  margin: 0 auto;
  padding: 22px 0;
  color: #eaf7ff;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  min-height: 72px;
  padding: 14px 18px;
  border: 1px solid rgba(132, 220, 255, 0.18);
  border-radius: 8px;
  background: rgba(5, 12, 30, 0.58);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(18px);
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.brand svg {
  color: #7cf7b7;
  filter: drop-shadow(0 0 16px rgba(124, 247, 183, 0.46));
  flex: 0 0 auto;
}

h1,
p {
  margin: 0;
  letter-spacing: 0;
}

h1 {
  color: #ffffff;
  font-size: clamp(24px, 3vw, 42px);
  line-height: 1.08;
  font-weight: 760;
}

.brand p {
  margin-top: 6px;
  color: rgba(235, 246, 255, 0.58);
  font-size: 12px;
  text-transform: uppercase;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(460px, 100%);
  height: 44px;
  padding: 0 14px;
  border: 1px solid rgba(132, 220, 255, 0.24);
  border-radius: 8px;
  background: rgba(4, 10, 24, 0.78);
  color: #9ce2ff;
}

.search-box:focus-within {
  border-color: rgba(124, 247, 183, 0.58);
  box-shadow: 0 0 0 3px rgba(124, 247, 183, 0.1);
}

input {
  min-width: 0;
  width: 100%;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: #f4fbff;
  font: inherit;
  font-size: 14px;
}

input::placeholder {
  color: rgba(235, 246, 255, 0.4);
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.stats-strip > div {
  padding: 14px 16px;
  border: 1px solid rgba(132, 220, 255, 0.15);
  border-radius: 8px;
  background: rgba(8, 18, 40, 0.5);
  backdrop-filter: blur(14px);
}

.stats-strip strong,
.stats-strip span {
  display: block;
}

.stats-strip strong {
  color: #ffffff;
  font-size: 24px;
  line-height: 1;
}

.stats-strip span {
  margin-top: 8px;
  color: rgba(235, 246, 255, 0.58);
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.active-signal {
  position: relative;
}

.active-signal::before {
  content: '';
  position: absolute;
  top: 14px;
  right: 14px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--signal-color);
  box-shadow: 0 0 18px var(--signal-color);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 360px);
  gap: 18px;
  align-items: stretch;
  min-height: 590px;
}

.sphere-shell {
  position: relative;
  min-width: 0;
  min-height: 590px;
  border: 1px solid rgba(132, 220, 255, 0.2);
  border-radius: 8px;
  background:
    linear-gradient(180deg, rgba(9, 18, 42, 0.42), rgba(2, 6, 18, 0.58)),
    radial-gradient(circle at 50% 50%, rgba(85, 214, 255, 0.12), transparent 48%);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 0 48px rgba(85, 214, 255, 0.08);
  overflow: hidden;
  backdrop-filter: blur(12px);
}

.sphere-shell::after {
  content: '';
  position: absolute;
  inset: auto 8% 20px;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(85, 214, 255, 0.72), transparent);
  box-shadow: 0 0 22px rgba(85, 214, 255, 0.62);
}

@media (max-width: 1180px) {
  .workspace {
    grid-template-columns: 1fr;
  }

  .sphere-shell {
    min-height: 540px;
  }
}

@media (max-width: 780px) {
  .galaxy-page {
    width: min(100vw - 20px, 1500px);
    padding: 10px 0;
  }

  .topbar {
    align-items: stretch;
    flex-direction: column;
  }

  .stats-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .workspace,
  .sphere-shell {
    min-height: auto;
  }
}
</style>
