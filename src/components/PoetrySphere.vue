<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Poem } from '../data/poems'
import { dynastyColors } from '../data/poems'
import { createPoemSphereNodes } from '../utils/sphere'
import type { PoemRelation } from '../utils/poemRelation'
import { getRelatedPoemIds } from '../utils/poemRelation'

const props = withDefaults(
  defineProps<{
    poems: Poem[]
    relations: PoemRelation[]
    selectedId?: string
    highlightedIds?: Set<string>
  }>(),
  {
    selectedId: '',
    highlightedIds: () => new Set<string>(),
  },
)

const emit = defineEmits<{
  hover: [payload: { poem: Poem; x: number; y: number } | null]
  select: [poem: Poem]
}>()

const container = ref<HTMLDivElement | null>(null)

let scene: THREE.Scene | null = null
let camera: THREE.PerspectiveCamera | null = null
let renderer: THREE.WebGLRenderer | null = null
let controls: OrbitControls | null = null
let animationFrame = 0
let resizeObserver: ResizeObserver | null = null
let sphereGroup: THREE.Group | null = null
let targetQuaternion: THREE.Quaternion | null = null
let raycaster: THREE.Raycaster | null = null
const pointer = new THREE.Vector2()
const nodeMeshes = new Map<string, THREE.Mesh>()
const lineMeshes: THREE.Line[] = []
const geometries: THREE.BufferGeometry[] = []
const materials: THREE.Material[] = []
let hoveredId = ''

function getPoemById(id: string) {
  return props.poems.find((poem) => poem.id === id)
}

function makeMaterial(color: string, opacity = 1) {
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
  })
  materials.push(material)
  return material
}

function resize() {
  if (!container.value || !camera || !renderer) return
  const { width, height } = container.value.getBoundingClientRect()
  camera.aspect = width / Math.max(height, 1)
  camera.updateProjectionMatrix()
  renderer.setSize(width, height, false)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
}

function createLine(source: THREE.Vector3, target: THREE.Vector3, color: string, relation: PoemRelation) {
  const middle = source.clone().add(target).multiplyScalar(0.5).normalize().multiplyScalar(2.46)
  const curve = new THREE.QuadraticBezierCurve3(source, middle, target)
  const points = curve.getPoints(28)
  const geometry = new THREE.BufferGeometry().setFromPoints(points)
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  geometries.push(geometry)
  materials.push(material)
  const line = new THREE.Line(geometry, material)
  line.userData = relation
  lineMeshes.push(line)
  sphereGroup?.add(line)
}

function buildScene() {
  if (!container.value) return

  scene = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
  camera.position.set(0, 0, 6.5)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  container.value.appendChild(renderer.domElement)

  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.enablePan = false
  controls.minDistance = 4
  controls.maxDistance = 9
  controls.autoRotate = true
  controls.autoRotateSpeed = 0.55

  raycaster = new THREE.Raycaster()
  sphereGroup = new THREE.Group()
  scene.add(sphereGroup)

  const haloGeometry = new THREE.SphereGeometry(2.22, 64, 64)
  const haloMaterial = new THREE.MeshBasicMaterial({
    color: '#1e8cff',
    transparent: true,
    opacity: 0.055,
    wireframe: true,
    blending: THREE.AdditiveBlending,
  })
  geometries.push(haloGeometry)
  materials.push(haloMaterial)
  sphereGroup.add(new THREE.Mesh(haloGeometry, haloMaterial))

  const nodeGeometry = new THREE.SphereGeometry(0.045, 16, 16)
  geometries.push(nodeGeometry)
  const glowGeometry = new THREE.SphereGeometry(0.105, 16, 16)
  geometries.push(glowGeometry)
  const nodes = createPoemSphereNodes(props.poems)

  nodes.forEach(({ poem, position }) => {
    const color = dynastyColors[poem.dynasty]
    const node = new THREE.Mesh(nodeGeometry, makeMaterial(color, 0.96))
    node.position.copy(position)
    node.userData = { poemId: poem.id, role: 'node' }
    nodeMeshes.set(poem.id, node)
    sphereGroup?.add(node)

    const glow = new THREE.Mesh(glowGeometry, makeMaterial(color, 0.18))
    glow.position.copy(position)
    glow.userData = { poemId: poem.id, role: 'glow' }
    sphereGroup?.add(glow)
  })

  props.relations.forEach((relation) => {
    const source = nodeMeshes.get(relation.source)
    const target = nodeMeshes.get(relation.target)
    if (!source || !target) return
    const sourcePoem = getPoemById(relation.source)
    createLine(
      source.position,
      target.position,
      sourcePoem ? dynastyColors[sourcePoem.dynasty] : '#55d6ff',
      relation,
    )
  })

  updateStyles()
  resize()
}

function activeRelationIds() {
  if (hoveredId) return getRelatedPoemIds(hoveredId, props.relations)
  if (props.selectedId) return getRelatedPoemIds(props.selectedId, props.relations)
  return new Set<string>()
}

function updateStyles() {
  const searchHighlights = props.highlightedIds
  const hasSearchFilter = searchHighlights.size > 0
  const relatedIds = activeRelationIds()

  nodeMeshes.forEach((mesh, id) => {
    const material = mesh.material as THREE.MeshBasicMaterial
    const isHovered = id === hoveredId
    const isSelected = id === props.selectedId
    const isRelated = relatedIds.has(id)
    const inSearch = searchHighlights.has(id)
    const shouldHighlight = isHovered || isSelected || isRelated || inSearch
    const shouldDim = hasSearchFilter ? !inSearch : Boolean(hoveredId || props.selectedId) && !shouldHighlight

    material.opacity = shouldDim ? 0.18 : shouldHighlight ? 1 : 0.84
    const scale = isHovered || isSelected ? 1.95 : isRelated || inSearch ? 1.35 : 1
    mesh.scale.setScalar(scale)
  })

  lineMeshes.forEach((line) => {
    const material = line.material as THREE.LineBasicMaterial
    const relation = line.userData as PoemRelation
    const connectedToHovered = hoveredId && (relation.source === hoveredId || relation.target === hoveredId)
    const connectedToSelected =
      props.selectedId && (relation.source === props.selectedId || relation.target === props.selectedId)
    const inSearch =
      searchHighlights.size > 0 && searchHighlights.has(relation.source) && searchHighlights.has(relation.target)

    material.opacity = connectedToHovered || connectedToSelected || inSearch ? 0.7 : hasSearchFilter ? 0.06 : 0.18
  })
}

function handlePointerMove(event: PointerEvent) {
  if (!container.value || !camera || !raycaster || !renderer) return
  const rect = renderer.domElement.getBoundingClientRect()
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  raycaster.setFromCamera(pointer, camera)

  const intersects = raycaster.intersectObjects(Array.from(nodeMeshes.values()), false)
  const poemId = intersects[0]?.object.userData.poemId ?? ''

  if (poemId !== hoveredId) {
    hoveredId = poemId
    updateStyles()
  }

  const poem = getPoemById(poemId)
  emit('hover', poem ? { poem, x: event.clientX, y: event.clientY } : null)
}

function handlePointerLeave() {
  hoveredId = ''
  updateStyles()
  emit('hover', null)
}

function handleClick() {
  if (!hoveredId) return
  const poem = getPoemById(hoveredId)
  if (!poem) return
  emit('select', poem)
  focusPoem(poem.id)
}

function focusPoem(id: string) {
  const mesh = nodeMeshes.get(id)
  if (!mesh || !sphereGroup) return
  const from = mesh.position.clone().normalize()
  const to = new THREE.Vector3(0, 0, 1)
  targetQuaternion = new THREE.Quaternion().setFromUnitVectors(from, to)
}

function animate() {
  animationFrame = window.requestAnimationFrame(animate)
  if (!scene || !camera || !renderer) return

  if (sphereGroup && targetQuaternion) {
    sphereGroup.quaternion.slerp(targetQuaternion, 0.06)
    if (sphereGroup.quaternion.angleTo(targetQuaternion) < 0.006) {
      targetQuaternion = null
    }
  }

  controls?.update()
  renderer.render(scene, camera)
}

function cleanup() {
  window.cancelAnimationFrame(animationFrame)
  resizeObserver?.disconnect()
  resizeObserver = null

  if (renderer) {
    renderer.domElement.removeEventListener('pointermove', handlePointerMove)
    renderer.domElement.removeEventListener('pointerleave', handlePointerLeave)
    renderer.domElement.removeEventListener('click', handleClick)
  }

  controls?.dispose()
  geometries.forEach((geometry) => geometry.dispose())
  materials.forEach((material) => material.dispose())
  nodeMeshes.clear()
  lineMeshes.splice(0, lineMeshes.length)

  if (renderer && container.value?.contains(renderer.domElement)) {
    container.value.removeChild(renderer.domElement)
  }

  renderer?.dispose()
  scene?.clear()
  renderer = null
  scene = null
  camera = null
  controls = null
  sphereGroup = null
}

watch(
  () => [props.selectedId, props.highlightedIds],
  () => updateStyles(),
  { deep: false },
)

onMounted(() => {
  buildScene()
  if (!renderer || !container.value) return

  renderer.domElement.addEventListener('pointermove', handlePointerMove)
  renderer.domElement.addEventListener('pointerleave', handlePointerLeave)
  renderer.domElement.addEventListener('click', handleClick)

  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container.value)
  animate()
})

onBeforeUnmount(cleanup)

defineExpose({ focusPoem })
</script>

<template>
  <div ref="container" class="poetry-sphere" />
</template>

<style scoped>
.poetry-sphere {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 540px;
  overflow: hidden;
  border-radius: 8px;
  cursor: grab;
}

.poetry-sphere:active {
  cursor: grabbing;
}

.poetry-sphere::before {
  content: '';
  position: absolute;
  inset: 8%;
  border-radius: 50%;
  background:
    radial-gradient(circle, rgba(85, 214, 255, 0.2), transparent 56%),
    radial-gradient(circle at 50% 38%, rgba(124, 247, 183, 0.12), transparent 38%);
  filter: blur(16px);
  opacity: 0.86;
}

:deep(canvas) {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
}

@media (max-width: 780px) {
  .poetry-sphere {
    min-height: 430px;
  }
}
</style>
