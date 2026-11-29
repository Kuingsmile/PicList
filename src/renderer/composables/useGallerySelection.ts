import { computed, reactive, type Ref, ref } from 'vue'

export function useGallerySelection(filteredIds: Ref<string[]>) {
  const choosedList = reactive<IObjT<boolean>>({})
  const lastChoosed = ref<string>()

  const isAllSelected = computed(() => {
    return filteredIds.value.length > 0 && filteredIds.value.every(id => choosedList[id])
  })

  const selectedCount = computed(() => {
    return Object.values(choosedList).filter(v => v).length
  })

  function handleChooseImage(selected: boolean, index: number, extend: boolean) {
    const id = filteredIds.value[index]
    if (id === undefined) return
    if (selected && extend && lastChoosed.value !== undefined) {
      const anchor = filteredIds.value.indexOf(lastChoosed.value)
      if (anchor >= 0) {
        for (let i = Math.min(anchor, index) + 1; i < Math.max(anchor, index); i++)
          choosedList[filteredIds.value[i]] = true
        // Keep the clicked item last in selection order for multi-copy.
        delete choosedList[id]
      }
    }
    choosedList[id] = selected
    if (selected) lastChoosed.value = id
  }

  function clearChoosedList() {
    for (const id of Object.keys(choosedList)) delete choosedList[id]
    lastChoosed.value = undefined
  }
  function retainSelection(ids: string[]) {
    const visible = new Set(ids)
    for (const id of Object.keys(choosedList)) if (!visible.has(id)) delete choosedList[id]
    if (lastChoosed.value && !visible.has(lastChoosed.value)) lastChoosed.value = undefined
  }

  function setAllSelected(selected: boolean) {
    for (const id of filteredIds.value) {
      if (selected) choosedList[id] = true
      else delete choosedList[id]
    }
  }

  return {
    choosedList,
    isAllSelected,
    selectedCount,
    handleChooseImage,
    clearChoosedList,
    setAllSelected,
    retainSelection,
  }
}
