<script setup lang="ts">
import { computed } from 'vue'
import avatarPng from '@/assets/figma/images/avatar.png'
import icLike from '@/assets/figma/icons/ic-like.svg'
import icComment from '@/assets/figma/icons/ic-comment.svg'
import icFavorite from '@/assets/figma/icons/ic-favorite.svg'
import icShare from '@/assets/figma/icons/ic-share.svg'

interface ActionItem {
  key: string
  icon: string
  count: string
}

interface Props {
  /** 头像图片地址 */
  avatarSrc?: string
  /** 是否已关注，控制加号按钮显示 */
  isFollowing?: boolean
  /** 点赞数 */
  likeCount?: string
  /** 评论数 */
  commentCount?: string
  /** 收藏数 */
  favoriteCount?: string
  /** 分享数 */
  shareCount?: string
}

const props = withDefaults(defineProps<Props>(), {
  avatarSrc: () => avatarPng,
  isFollowing: false,
  likeCount: '23',
  commentCount: '14',
  favoriteCount: '0',
  shareCount: '2',
})

const emit = defineEmits<{
  (e: 'click-avatar'): void
  (e: 'click-like'): void
  (e: 'click-comment'): void
  (e: 'click-favorite'): void
  (e: 'click-share'): void
}>()

const actions = computed<ActionItem[]>(() => [
  { key: 'like', icon: icLike, count: props.likeCount },
  { key: 'comment', icon: icComment, count: props.commentCount },
  { key: 'favorite', icon: icFavorite, count: props.favoriteCount },
  { key: 'share', icon: icShare, count: props.shareCount },
])

function onActionClick(key: string) {
  switch (key) {
    case 'like':
      emit('click-like')
      break
    case 'comment':
      emit('click-comment')
      break
    case 'favorite':
      emit('click-favorite')
      break
    case 'share':
      emit('click-share')
      break
  }
}
</script>

<template>
  <div class="right-action-panel">
    <!-- 头像 -->
    <div class="action-item avatar-item" @click="emit('click-avatar')">
      <div class="avatar-wrap">
        <img class="avatar" :src="avatarSrc" alt="avatar" />
        <div v-if="!isFollowing" class="follow-badge">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <path d="M5 1V9M1 5H9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
          </svg>
        </div>
      </div>
    </div>

    <!-- 点赞 / 评论 / 收藏 / 分享 -->
    <div
      v-for="action in actions"
      :key="action.key"
      class="action-item"
      @click="onActionClick(action.key)"
    >
      <img class="action-icon" :src="action.icon" :alt="action.key" />
      <span class="action-count">{{ action.count }}</span>
    </div>
  </div>
</template>

<style scoped>
.right-action-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 44px;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.avatar-wrap {
  position: relative;
  width: 44px;
  height: 44px;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.6);
}

.follow-badge {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ea2a9e 0%, #b91c7a 100%);
  color: #ffffff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
}

.action-icon {
  width: 32px;
  height: 32px;
  object-fit: contain;
}

.action-count {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.17;
  color: #ffffff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
}
</style>
