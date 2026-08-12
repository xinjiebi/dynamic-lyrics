<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  /** 当前进度，0 ~ 100 */
  progress?: number
}

const props = withDefaults(defineProps<Props>(), {
  progress: 7.8,
})

const emit = defineEmits<{
  (e: 'update:progress', value: number): void
  (e: 'seek', value: number): void
}>()

const progressPercent = computed(() => {
  const p = Math.max(0, Math.min(100, props.progress))
  return `${p}%`
})

function onTrackClick(event: MouseEvent) {
  const track = event.currentTarget as HTMLDivElement
  const rect = track.getBoundingClientRect()
  const ratio = (event.clientX - rect.left) / rect.width
  const newProgress = Math.max(0, Math.min(100, ratio * 100))
  emit('update:progress', newProgress)
  emit('seek', newProgress)
}
</script>

<template>
  <div class="progress-bar">
    <div class="track" @click="onTrackClick">
      <div class="played" :style="{ width: progressPercent }" />
      <div class="thumb" :style="{ left: progressPercent }" />
    </div>
  </div>
</template>

<style scoped>
.progress-bar {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0 20px;
  box-sizing: border-box;
}

.track {
  position: relative;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.3);
  cursor: pointer;
}

.played {
  position: absolute;
  left: 0;
  height: 2px;
  border-radius: 1px;
  background: #ffffff;
}

.thumb {
  position: absolute;
  top: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #ffffff;
  transform: translate(-50%, -50%);
}
</style>
