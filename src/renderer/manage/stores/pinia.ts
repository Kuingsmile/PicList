import { createPinia } from 'pinia'
import persistedState from 'pinia-plugin-persistedstate'

export const managePinia = createPinia().use(persistedState)
