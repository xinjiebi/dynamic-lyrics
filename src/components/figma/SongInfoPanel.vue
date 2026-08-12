<script setup lang="ts">
interface Props {
  /** 歌曲名，例如 Know Somebody */
  songName?: string
  /** 歌手名，不带 @，组件会自动追加 */
  artistName?: string
  /** 描述文案 */
  description?: string
}

withDefaults(defineProps<Props>(), {
  songName: 'Know Somebody',
  artistName: 'Ava Max',
  description: 'An old guitar. #oldschool #jazz... more',
})
</script>

<template>
  <div class="song-info-panel">


    <!-- 歌曲信息 -->
    <div class="song-meta">
      <h1 class="song-name">{{ songName }}</h1>
      <p class="artist-name">@{{ artistName }}</p>
    </div>

    <!-- 描述 -->
    <p v-if="description" class="description">{{ description }}</p>
  </div>
</template>

<style scoped>
.song-info-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #ffffff;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.spark-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  width: fit-content;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
}

.spark-icon {
  font-size: 13px;
}

.spark-text {
  background: linear-gradient(90deg, #ffffff 0%, #ffffff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.song-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.song-name {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.17;
  letter-spacing: -0.02em;
}

.artist-name {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.71;
  color: rgba(255, 255, 255, 0.9);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.tag {
  font-size: 8px;
  font-weight: 700;
  line-height: 1.25;
  color: rgba(255, 255, 255, 0.9);
}

.description {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 1.21;
  color: rgba(255, 255, 255, 0.9);
}
</style>
