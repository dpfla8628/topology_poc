import { createApp } from 'vue'
import App from './App.vue'
import './assets/main.css'

async function setupApp() {
  try {
    // ✅ Vue 인스턴스를 비동기 로딩
    const vueModule = await import('vue')
    const { createApp } = vueModule
    
    const app = createApp(App)
    app.mount('#app')
  } catch (err) {
    console.error('Module Federation import failed:', err)
    
    // ✅ Federation 실패 시 기본 Vue 인스턴스 사용
    const app = createApp(App)
    app.mount('#app')
  }
}

setupApp()
