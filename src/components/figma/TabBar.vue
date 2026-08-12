<script setup lang="ts">
import tabHome from '@/assets/figma/icons/tab-home.svg'
import tabDiscover from '@/assets/figma/icons/tab-discover.svg'
import tabCreate from '@/assets/figma/icons/tab-create.svg'
import tabMessages from '@/assets/figma/icons/tab-messages.svg'
import tabProfile from '@/assets/figma/icons/tab-profile.svg'

interface TabItem {
  key: string
  label?: string
  icon: string
}

interface Props {
  /** 当前激活项 */
  activeKey?: string
}

withDefaults(defineProps<Props>(), {
  activeKey: 'home',
})

const emit = defineEmits<{
  (e: 'change', key: string): void
}>()

const tabs: TabItem[] = [
  { key: 'home', icon: tabHome },
  { key: 'discover', icon: tabDiscover },
  { key: 'create', icon: tabCreate },
  { key: 'messages', icon: tabMessages },
  { key: 'profile', icon: tabProfile },
]

function onTabClick(key: string) {
  emit('change', key)
}
</script>

<template>
  <div class="tab-bar">
    <div class="tab-items">
      <div
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: activeKey === tab.key, create: tab.key === 'create' }"
        @click="onTabClick(tab.key)"
      >
        <img class="tab-icon" :src="tab.icon" :alt="tab.key" />
        <span v-if="tab.label" class="tab-label">{{ tab.label }}</span>
      </div>
    </div>

    <!-- 系统导航条占位 -->
    <div class="home-indicator" />
  </div>
</template>

<style scoped>
.tab-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 76px;
  padding-bottom: env(safe-area-inset-bottom, 0px);
  box-sizing: border-box;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.6) 100%);
}

.tab-items {
  display: flex;
  align-items: flex-end;
  justify-content: flex-start;
  gap: 18px;
  width: 100%;
  height: 60px;
  padding: 0 20px;
  box-sizing: border-box;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
  width: 57.6px;
  min-height: 35px;
  cursor: pointer;
  opacity: 0.8;
  transition: opacity 0.2s ease;
}

.tab-item.active {
  opacity: 1;
}

.tab-item.create {
    width: 52px;
    height: 52px;
}

.tab-icon {
  width: 58px;
  height: 58px;
  object-fit: contain;
}

.tab-label {
  font-size: 10px;
  font-weight: 400;
  line-height: 1.1;
  color: #ffffff;
}

.home-indicator {
  width: 120px;
  height: 4px;
  margin: 6px auto;
  border-radius: 2px;
  background: #ffffff;
}
</style>
