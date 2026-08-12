import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  const title = ref('dynamic-lyrics')

  function setTitle(value: string) {
    title.value = value
  }

  return { title, setTitle }
})
