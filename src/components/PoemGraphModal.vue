<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Network, X } from '@lucide/vue'
import * as echarts from 'echarts'
import type { ECharts, EChartsOption } from 'echarts'
import type { Poem } from '../data/poems'
import { dynastyColors } from '../data/poems'
import type { PoemRelation } from '../utils/poemRelation'
import { getRelatedPoemIds } from '../utils/poemRelation'

const props = defineProps<{
  visible: boolean
  poem: Poem | null
  poems: Poem[]
  relations: PoemRelation[]
}>()

const emit = defineEmits<{
  close: []
}>()

const chartEl = ref<HTMLDivElement | null>(null)
let chart: ECharts | null = null
let resizeObserver: ResizeObserver | null = null

function disposeChart() {
  resizeObserver?.disconnect()
  resizeObserver = null
  chart?.dispose()
  chart = null
}

function buildGraphOption(poem: Poem): EChartsOption {
  const relatedIds = getRelatedPoemIds(poem.id, props.relations)
  const relatedPoems = props.poems.filter((item) => relatedIds.has(item.id)).slice(0, 10)
  const nodes = [
    {
      id: poem.id,
      name: poem.title,
      category: 0,
      symbolSize: 64,
      itemStyle: { color: dynastyColors[poem.dynasty] },
      label: { fontSize: 16, fontWeight: 700 },
    },
    {
      id: `author:${poem.author}`,
      name: poem.author,
      category: 1,
      symbolSize: 42,
      itemStyle: { color: '#ffce73' },
    },
    {
      id: `dynasty:${poem.dynasty}`,
      name: poem.dynasty,
      category: 2,
      symbolSize: 40,
      itemStyle: { color: dynastyColors[poem.dynasty] },
    },
    ...poem.themes.map((theme) => ({
      id: `theme:${theme}`,
      name: theme,
      category: 3,
      symbolSize: 34,
      itemStyle: { color: '#7cf7b7' },
    })),
    ...poem.images.map((image) => ({
      id: `image:${image}`,
      name: image,
      category: 4,
      symbolSize: 30,
      itemStyle: { color: '#55d6ff' },
    })),
    ...relatedPoems.map((item) => ({
      id: item.id,
      name: item.title,
      category: 5,
      symbolSize: 30,
      itemStyle: { color: dynastyColors[item.dynasty] },
    })),
  ]

  const links = [
    { source: poem.id, target: `author:${poem.author}`, relation: '作者' },
    { source: poem.id, target: `dynasty:${poem.dynasty}`, relation: '朝代' },
    ...poem.themes.map((theme) => ({ source: poem.id, target: `theme:${theme}`, relation: '主题' })),
    ...poem.images.map((image) => ({ source: poem.id, target: `image:${image}`, relation: '意象' })),
    ...relatedPoems.map((item) => ({ source: poem.id, target: item.id, relation: '相关诗歌' })),
  ]

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(6, 13, 30, 0.92)',
      borderColor: 'rgba(132, 220, 255, 0.32)',
      textStyle: { color: '#eaf7ff' },
      formatter: (params: any) => {
        const relation = params.data?.relation ? `<br/>${params.data.relation}` : ''
        return `${params.name}${relation}`
      },
    },
    legend: {
      top: 8,
      textStyle: { color: 'rgba(235, 246, 255, 0.72)' },
      data: ['当前诗歌', '作者', '朝代', '主题', '意象', '相关诗歌'],
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        draggable: true,
        categories: [
          { name: '当前诗歌' },
          { name: '作者' },
          { name: '朝代' },
          { name: '主题' },
          { name: '意象' },
          { name: '相关诗歌' },
        ],
        data: nodes,
        links,
        force: {
          repulsion: 360,
          edgeLength: [82, 168],
          gravity: 0.08,
        },
        lineStyle: {
          color: 'source',
          opacity: 0.48,
          curveness: 0.18,
        },
        emphasis: {
          focus: 'adjacency',
          lineStyle: { width: 4 },
        },
        label: {
          show: true,
          color: '#f4fbff',
          formatter: '{b}',
        },
        edgeLabel: {
          show: true,
          color: 'rgba(235, 246, 255, 0.54)',
          fontSize: 10,
          formatter: (params: any) => params.data?.relation ?? '',
        },
      } as any,
    ],
  }
}

async function initChart() {
  if (!props.visible || !props.poem) return
  disposeChart()
  await nextTick()

  if (!chartEl.value || !props.poem) return
  chart = echarts.init(chartEl.value)
  chart.setOption(buildGraphOption(props.poem))

  resizeObserver = new ResizeObserver(() => chart?.resize())
  resizeObserver.observe(chartEl.value)
}

watch(
  () => props.visible,
  (visible) => {
    if (visible) {
      void initChart()
    } else {
      disposeChart()
    }
  },
)

watch(
  () => props.poem?.id,
  () => {
    if (props.visible) void initChart()
  },
)

onBeforeUnmount(disposeChart)
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-shell" @click.self="emit('close')">
      <section class="graph-modal" role="dialog" aria-modal="true" aria-labelledby="graph-title">
        <header>
          <div>
            <span>Knowledge Graph</span>
            <h2 id="graph-title">
              <Network :size="22" aria-hidden="true" />
              {{ poem?.title }} 关系图谱
            </h2>
          </div>
          <button type="button" @click="emit('close')" title="关闭图谱">
            <X :size="22" aria-hidden="true" />
          </button>
        </header>
        <div ref="chartEl" class="chart" />
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-shell {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(2, 5, 14, 0.68);
  backdrop-filter: blur(8px);
}

.graph-modal {
  width: min(980px, 100%);
  height: min(720px, calc(100vh - 48px));
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(132, 220, 255, 0.28);
  border-radius: 8px;
  background: linear-gradient(180deg, rgba(8, 18, 42, 0.94), rgba(5, 9, 24, 0.92));
  box-shadow:
    0 28px 100px rgba(0, 0, 0, 0.56),
    0 0 70px rgba(85, 214, 255, 0.12);
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 18px 20px;
  border-bottom: 1px solid rgba(132, 220, 255, 0.18);
}

header span {
  color: #55d6ff;
  font-size: 12px;
}

h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0 0;
  color: #ffffff;
  font-size: 22px;
  letter-spacing: 0;
}

button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid rgba(132, 220, 255, 0.2);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  color: #eaf7ff;
  cursor: pointer;
}

.chart {
  min-height: 0;
  flex: 1;
}
</style>
