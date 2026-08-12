<script setup lang="ts">
import SongInfoPanel from './SongInfoPanel.vue'
import RightActionPanel from './RightActionPanel.vue'
import ProgressBar from './ProgressBar.vue'
import TabBar from './TabBar.vue'

interface Props {
  /** 歌曲名 */
  songName?: string
  /** 歌手名（不带 @） */
  artistName?: string
  /** 描述文案 */
  description?: string
  /** 头像地址 */
  avatarSrc?: string
  /** 是否已关注 */
  isFollowing?: boolean
  /** 互动数据 */
  likeCount?: string
  commentCount?: string
  favoriteCount?: string
  shareCount?: string
  /** 播放进度 0 ~ 100 */
  progress?: number
  /** 当前 tab */
  activeTab?: string
  /** 右侧操作栏是否可见 */
  rightActionVisible?: boolean
}

withDefaults(defineProps<Props>(), {
  songName: 'Know Somebody',
  artistName: 'Ava Max',
  description: 'An old guitar. #oldschool #jazz... more',
  isFollowing: false,
  likeCount: '23',
  commentCount: '14',
  favoriteCount: '0',
  shareCount: '2',
  progress: 7.8,
  activeTab: 'home',
  rightActionVisible: true,
})

const emit = defineEmits<{
  (e: 'click-avatar'): void
  (e: 'click-like'): void
  (e: 'click-comment'): void
  (e: 'click-favorite'): void
  (e: 'click-share'): void
  (e: 'seek', value: number): void
  (e: 'update:progress', value: number): void
  (e: 'tab-change', key: string): void
}>()
</script>

<template>
  <div class="player-overlay">
    <!-- 左侧歌曲信息 -->
    <div class="overlay-left">
      <SongInfoPanel
        :song-name="songName"
        :artist-name="artistName"
        :description="description"
      />
    </div>

    <!-- 右侧固定操作区 -->
    <div class="overlay-right" :class="{ hidden: !rightActionVisible }">
      <RightActionPanel
        :avatar-src="avatarSrc"
        :is-following="isFollowing"
        :like-count="likeCount"
        :comment-count="commentCount"
        :favorite-count="favoriteCount"
        :share-count="shareCount"
        @click-avatar="emit('click-avatar')"
        @click-like="emit('click-like')"
        @click-comment="emit('click-comment')"
        @click-favorite="emit('click-favorite')"
        @click-share="emit('click-share')"
      />
    </div>

    <!-- 底部进度条 -->
    <div class="overlay-progress">
      <ProgressBar
        :progress="progress"
        @update:progress="emit('update:progress', $event)"
        @seek="emit('seek', $event)"
      />
    </div>

    <!-- 底部 tabbar -->
    <TabBar
      :active-key="activeTab"
      @change="emit('tab-change', $event)"
    />
  </div>
</template>

<style scoped>
.player-overlay {
  position: fixed;
  inset: 0;
  z-index: 20;
  pointer-events: none;
}

.overlay-left {
  position: absolute;
  left: 16px;
  bottom: calc(130px - 2rem);
  z-index: 21;
  width: calc(100% - 80px);
  max-width: 276px;
  pointer-events: auto;
}

.overlay-right {
  position: absolute;
  right: 10px;
  bottom: calc(130px - 2rem);
  z-index: 21;
  pointer-events: auto;
  transition: opacity 1.5s ease, transform 1.5s ease;
}

.overlay-right.hidden {
  opacity: 0;
  pointer-events: none;
}

.overlay-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 76px;
  z-index: 21;
  pointer-events: auto;
}

/* 桌面端居中预览 */
@media (min-width: 480px) {
  .player-overlay {
    position: absolute;
    width: 375px;
    left: 50%;
    transform: translateX(-50%);
  }

  .overlay-left {
    left: 16px;
    width: 276px;
  }
}
</style>
