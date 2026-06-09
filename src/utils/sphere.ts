import * as THREE from 'three'
import type { Poem } from '../data/poems'

export interface PoemSphereNode {
  poem: Poem
  position: THREE.Vector3
}

export function fibonacciSphere(count: number, radius = 2.15): THREE.Vector3[] {
  const points: THREE.Vector3[] = []
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / Math.max(count - 1, 1)) * 2
    const horizontalRadius = Math.sqrt(1 - y * y)
    const theta = goldenAngle * index

    points.push(
      new THREE.Vector3(
        Math.cos(theta) * horizontalRadius * radius,
        y * radius,
        Math.sin(theta) * horizontalRadius * radius,
      ),
    )
  }

  return points
}

export function createPoemSphereNodes(poems: Poem[], radius = 2.15): PoemSphereNode[] {
  const positions = fibonacciSphere(poems.length, radius)
  return poems.map((poem, index) => ({
    poem,
    position: positions[index],
  }))
}
