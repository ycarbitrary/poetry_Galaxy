import type { Poem } from '../data/poems'

export type RelationType = 'author' | 'dynasty' | 'theme' | 'image' | 'manual'

export interface PoemRelation {
  source: string
  target: string
  type: RelationType
  label: string
  weight: number
}

function relationKey(source: string, target: string) {
  return [source, target].sort().join('__')
}

function sharedItems(left: string[], right: string[]) {
  const rightSet = new Set(right)
  return left.filter((item) => rightSet.has(item))
}

export function buildPoemRelations(poems: Poem[]): PoemRelation[] {
  const relationMap = new Map<string, PoemRelation>()
  const poemMap = new Map(poems.map((poem) => [poem.id, poem]))

  const upsert = (source: string, target: string, type: RelationType, label: string, weight: number) => {
    if (source === target) return
    const key = relationKey(source, target)
    const existing = relationMap.get(key)

    if (!existing || weight > existing.weight) {
      relationMap.set(key, { source, target, type, label, weight })
    }
  }

  for (let index = 0; index < poems.length; index += 1) {
    const current = poems[index]

    current.relatedPoemIds.forEach((targetId) => {
      if (poemMap.has(targetId)) upsert(current.id, targetId, 'manual', '相关诗歌', 4)
    })

    for (let nextIndex = index + 1; nextIndex < poems.length; nextIndex += 1) {
      const next = poems[nextIndex]
      const themes = sharedItems(current.themes, next.themes)
      const images = sharedItems(current.images, next.images)

      if (current.author === next.author) {
        upsert(current.id, next.id, 'author', `同作者：${current.author}`, 5)
      } else if (themes.length > 0) {
        upsert(current.id, next.id, 'theme', `共同主题：${themes.slice(0, 2).join('、')}`, 3)
      } else if (images.length > 0) {
        upsert(current.id, next.id, 'image', `共同意象：${images.slice(0, 2).join('、')}`, 2)
      } else if (current.dynasty === next.dynasty && relationMap.size < poems.length * 3) {
        upsert(current.id, next.id, 'dynasty', `同朝代：${current.dynasty}`, 1)
      }
    }
  }

  return Array.from(relationMap.values())
}

export function getRelatedPoemIds(poemId: string, relations: PoemRelation[]) {
  const ids = new Set<string>()

  relations.forEach((relation) => {
    if (relation.source === poemId) ids.add(relation.target)
    if (relation.target === poemId) ids.add(relation.source)
  })

  return ids
}

export function matchesPoem(poem: Poem, keyword: string) {
  const normalized = keyword.trim().toLowerCase()
  if (!normalized) return true

  const source = [
    poem.title,
    poem.author,
    poem.dynasty,
    poem.year,
    poem.summary,
    ...poem.themes,
    ...poem.images,
  ]
    .join(' ')
    .toLowerCase()

  return source.includes(normalized)
}
