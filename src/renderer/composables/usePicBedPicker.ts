import { useStorage } from '@vueuse/core'
import { computed, type Ref, ref } from 'vue'

import { MAX_FAVORITE_PICBEDS } from '@/composables/useFavoritePicbeds'

export interface IPickerGroup {
  type: string
  name: string
  targets: IUploadTarget[]
}

export function usePicBedPicker(targets: Ref<IUploadTarget[]>) {
  const query = ref('')
  const favoritePicbeds = useStorage<IFavoritePicbedItem[]>('favorite-picbeds', [])
  const isFavoritesFull = computed(() => favoritePicbeds.value.length >= MAX_FAVORITE_PICBEDS)
  const searchTerms = computed(() => query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean))
  const isSearching = computed(() => searchTerms.value.length > 0)

  const filteredTargets = computed(() => {
    if (!isSearching.value) return targets.value
    return targets.value.filter(target => {
      const label = `${target.name} ${target.type} ${target.configName}`.toLocaleLowerCase()
      return searchTerms.value.every(term => label.includes(term))
    })
  })

  const rankedSearchResults = computed(() => {
    if (!isSearching.value) return []
    const fullQuery = query.value.trim().toLocaleLowerCase()
    return filteredTargets.value
      .map((target, index) => {
        const configLower = target.configName.toLocaleLowerCase()
        const nameLower = target.name.toLocaleLowerCase()
        const typeLower = target.type.toLocaleLowerCase()
        let score = 0
        if (configLower === fullQuery || nameLower === fullQuery) score += 10
        else if (
          configLower.startsWith(fullQuery) ||
          nameLower.startsWith(fullQuery) ||
          typeLower.startsWith(fullQuery)
        )
          score += 5
        else if (configLower.includes(fullQuery) || nameLower.includes(fullQuery)) score += 2
        if (isFavorite(target)) score += 1
        return { target, score, index }
      })
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map(item => item.target)
  })

  const groups = computed<IPickerGroup[]>(() => {
    const grouped = new Map<string, IPickerGroup>()
    targets.value.forEach(target => {
      if (!grouped.has(target.type)) grouped.set(target.type, { type: target.type, name: target.name, targets: [] })
      grouped.get(target.type)!.targets.push(target)
    })
    return [...grouped.values()]
  })

  function isFavorite(target: IUploadTarget) {
    if (!target.configId) return false
    return favoritePicbeds.value.some(item => item.type === target.type && item.id === target.configId)
  }

  function changeFavorite(target: IUploadTarget) {
    if (!target.configId) return
    const index = favoritePicbeds.value.findIndex(item => item.type === target.type && item.id === target.configId)
    if (index !== -1) {
      favoritePicbeds.value.splice(index, 1)
    } else {
      if (isFavoritesFull.value) return
      favoritePicbeds.value.push({
        id: target.configId,
        type: target.type,
        configName: target.configName,
      })
    }
  }
  return {
    query,
    searchTerms,
    isSearching,
    filteredTargets,
    rankedSearchResults,
    groups,
    isFavorite,
    isFavoritesFull,
    changeFavorite,
  }
}
