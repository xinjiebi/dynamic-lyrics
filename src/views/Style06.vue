<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import song1Audio from '@/assets/audio/2U - David Guetta、Justin Bieber.mp3'
import song1Lrc from '@/assets/audio/2U - David Guetta、Justin Bieber.lrc?raw'
import song1Bg from '@/assets/bg/bg01/bg.jpg'
import song1BgBlur from '@/assets/bg/bg01/bgBlur.jpg'
import song2Audio from '@/assets/audio/我是不是你最疼爱的人-半吨兄弟.mp3'
import song2Lrc from '@/assets/audio/我是不是你最疼爱的人-半吨兄弟-歌词.lrc?raw'
import song2Bg from '@/assets/bg/bg02/bg.jpg'
import song2BgBlur from '@/assets/bg/bg02/bgBlur.jpg'
import PlayerOverlay from '@/components/figma/PlayerOverlay.vue'

const router = useRouter()
const audioRef = ref<HTMLAudioElement | null>(null)
const currentIndex = ref(-1)
const isPlaying = ref(false)
const showStartTip = ref(true)
const progress = ref(7.8)

interface LyricLine {
  time: number
  text: string
}

interface CaptionItem {
  index: number
  text: string
  state: 'active' | 'prev-left' | 'prev-top' | 'old-left' | 'old-top'
}

interface SongConfig {
  audio: string
  lrc: string
  bgNormal: string
  bgBlur: string
}

const songs: SongConfig[] = [
  { audio: song1Audio, lrc: song1Lrc, bgNormal: song1Bg, bgBlur: song1BgBlur },
  { audio: song2Audio, lrc: song2Lrc, bgNormal: song2Bg, bgBlur: song2BgBlur },
]

const currentSongIndex = ref(0)

const audioSrc = computed(() => songs[currentSongIndex.value].audio)
const bgNormal = computed(() => songs[currentSongIndex.value].bgNormal)
const bgBlur = computed(() => songs[currentSongIndex.value].bgBlur)

const visibleCaptions = ref<CaptionItem[]>([])

function isMetadata(text: string): boolean {
  const keywords = [
    '作词', '作曲', '编曲', '原唱', '歌手', '专辑', '制作人', '混音', '监制', '出品', '发行',
    '吉他', '和声', '录音', '母带', '工程师', '录音棚', '母带棚', '宣发', '统筹', '授权',
    '翻唱', '腾讯音乐', '启明星', 'studio', 'music', 'official', 'cover',
    'Lyricist', 'Composer', 'Arranger', 'Producer', 'Mixer', 'Mastering', 'Engineer',
    'Piano', 'Vocoder', 'Programming', 'DJ', 'Recording', 'Guitar', 'Chorus', 'Vocal',
    'Design', 'Publishing', 'Coordinator', 'Supervisor',
  ]
  return keywords.some((keyword) => text.toLowerCase().includes(keyword.toLowerCase())) || /^.{3,30}\s*-\s*.{2,30}$/.test(text)
}

function parseLrc(text: string): LyricLine[] {
  const lines: LyricLine[] = []
  text.replace(/^﻿/, '').split('\n').forEach((line) => {
    const match = line.match(/^\[(\d{2}):(\d{2})\.(\d{1,3})\](.*)$/)
    if (!match) return
    const minutes = parseInt(match[1], 10)
    const seconds = parseInt(match[2], 10)
    const millis = parseInt(match[3].padEnd(3, '0'), 10)
    const lyricText = match[4].trim()
    if (!lyricText) return
    if (isMetadata(lyricText)) return
    const time = minutes * 60 + seconds + millis / 1000
    lines.push({ time, text: lyricText })
  })
  return lines
}

const parsedLyrics = ref<LyricLine[]>(parseLrc(songs[currentSongIndex.value].lrc))
const lyrics = computed(() => parsedLyrics.value)

const inLyricMode = computed(() => currentIndex.value >= 0 && currentIndex.value < lyrics.value.length - 1)

watch(currentIndex, (newIndex) => {
  if (newIndex < 0) {
    visibleCaptions.value = []
    return
  }

  // 把旧 active 降级为 prev，旧 prev 按原方向继续甩出
  visibleCaptions.value.forEach((item) => {
    if (item.state === 'active') {
      item.state = newIndex % 2 === 0 ? 'prev-left' : 'prev-top'
    } else if (item.state === 'prev-left') {
      item.state = 'old-left'
    } else if (item.state === 'prev-top') {
      item.state = 'old-top'
    }
  })

  // 延迟移除 old
  setTimeout(() => {
    visibleCaptions.value = visibleCaptions.value.filter(
      (item) => item.state !== 'old-left' && item.state !== 'old-top'
    )
  }, 350)

  // 添加新的当前句
  const text = lyrics.value[newIndex]?.text || ''
  visibleCaptions.value.push({ index: newIndex, text, state: 'active' })
})

function updateCurrentLine() {
  const audio = audioRef.value
  if (!audio) return
  const time = audio.currentTime
  let index = -1
  for (let i = 0; i < lyrics.value.length; i++) {
    if (lyrics.value[i].time <= time) {
      index = i
    } else {
      break
    }
  }
  if (index !== currentIndex.value) {
    currentIndex.value = index
  }
  progress.value = Math.min(100, (time / audio.duration) * 100)
}

function startPlay() {
  const audio = audioRef.value
  if (!audio) return
  audio.play().then(() => {
    isPlaying.value = true
    showStartTip.value = false
  }).catch(() => {
    showStartTip.value = true
  })
}

function onEnded() {
  currentIndex.value = -1
  visibleCaptions.value = []
}

function pausePlay() {
  if (isSwiping) {
    isSwiping = false
    return
  }
  const audio = audioRef.value
  if (!audio || audio.paused) return
  audio.pause()
  isPlaying.value = false
  showStartTip.value = true
}

function onSeek(value: number) {
  const audio = audioRef.value
  if (!audio || !audio.duration) return
  audio.currentTime = (value / 100) * audio.duration
}

function loadSong(index: number) {
  currentSongIndex.value = index
  parsedLyrics.value = parseLrc(songs[index].lrc)
  currentIndex.value = -1
  visibleCaptions.value = []
  progress.value = 0

  const audio = audioRef.value
  if (audio) {
    audio.pause()
    audio.currentTime = 0
    audio.load()
    startPlay()
  }
}

function nextSong() {
  const next = (currentSongIndex.value + 1) % songs.length
  loadSong(next)
}

function prevSong() {
  const prev = (currentSongIndex.value - 1 + songs.length) % songs.length
  loadSong(prev)
}

let touchStartY = 0
let touchStartTime = 0
let isSwiping = false

function onTouchStart(e: TouchEvent) {
  touchStartY = e.touches[0].clientY
  touchStartTime = Date.now()
  isSwiping = false
}

function onTouchMove(e: TouchEvent) {
  const deltaY = touchStartY - e.touches[0].clientY
  if (Math.abs(deltaY) > 10) {
    isSwiping = true
  }
}

function onTouchEnd(e: TouchEvent) {
  const deltaY = touchStartY - e.changedTouches[0].clientY
  const duration = Date.now() - touchStartTime
  const threshold = 50

  if (Math.abs(deltaY) > threshold && duration < 500) {
    e.preventDefault()
    if (deltaY > 0) {
      nextSong()
    } else {
      prevSong()
    }
  }
  isSwiping = false
}

function goBack() {
  router.back()
}

onMounted(() => {
  const audio = audioRef.value
  if (audio) {
    audio.volume = 1
    startPlay()
  }
})

onUnmounted(() => {
  const audio = audioRef.value
  if (audio) {
    audio.pause()
    audio.currentTime = 0
  }
})
</script>

<template>
  <div class="style06-figma">
    <div
      :key="`bg-normal-${currentSongIndex}`"
      class="bg-layer bg-normal"
      :style="{ backgroundImage: `url(${bgNormal})` }"
    />
    <div
      :key="`bg-blur-${currentSongIndex}`"
      class="bg-layer bg-blur"
      :class="{ active: inLyricMode }"
      :style="{ backgroundImage: `url(${bgBlur})` }"
    />

    <button class="back-btn" @click="goBack">←</button>

    <main
      class="style06-content"
      @click="pausePlay"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
    >
      <div class="caption-stage">
        <div class="caption-container">
          <div
            v-for="item in visibleCaptions"
            :key="item.index"
            class="caption-item"
            :class="item.state"
          >
            <div class="caption-text">{{ item.text }}</div>
          </div>
        </div>
      </div>

      <div v-if="showStartTip" class="start-tip" @click.stop="startPlay">
        play
      </div>

      <audio
        :key="currentSongIndex"
        ref="audioRef"
        :src="audioSrc"
        loop
        autoplay
        @timeupdate="updateCurrentLine"
        @ended="onEnded"
      />
    </main>

    <PlayerOverlay
      :progress="progress"
      :right-action-visible="!inLyricMode"
      @seek="onSeek"
      @update:progress="progress = $event"
    />
  </div>
</template>

<style scoped>
:root {
  --bg-color: #000000;
  --text-main: #ffffff;
  --text-highlight: #ff2b55;
}

.style06-figma {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  background-color: var(--bg-color);
  overflow: hidden;
}

.bg-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  background-size: cover;
  background-position: center;
  transition: opacity 1.5s ease;
}

.bg-normal {
  opacity: 1;
}

.bg-blur {
  opacity: 0;
}

.bg-blur.active {
  opacity: 1;
}

.back-btn {
  position: fixed;
  top: 12px;
  left: 12px;
  z-index: 100;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 18px;
  line-height: 1;
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.style06-content {
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.caption-stage {
  position: relative;
  width: 100%;
  height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateY(-50px);
  z-index: 10;
}

.caption-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.caption-item {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 85%;
  text-align: center;
  transform-origin: center center;
  transition: all 0.32s cubic-bezier(0.18, 0.89, 0.32, 1.28);
  will-change: transform, opacity;
  pointer-events: none;
}

.caption-text {
  font-size: clamp(28px, 8vw, 40px);
  font-weight: 900;
  line-height: 1.2;
  letter-spacing: 2px;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: break-word;
  color: #ffffff;
}

.caption-item.active {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1) rotate(0deg);
  text-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
  z-index: 10;
}

.caption-item.prev-left {
  opacity: 0.15;
  transform: translate(-95%, -50%) scale(0.55) rotate(-18deg);
  filter: blur(1px);
  z-index: 5;
}

.caption-item.prev-top {
  opacity: 0.15;
  transform: translate(-50%, -120%) scale(0.55) rotate(18deg);
  filter: blur(1px);
  z-index: 5;
}

.caption-item.old-left {
  opacity: 0;
  transform: translate(-130%, -50%) scale(0.3) rotate(-25deg);
  filter: blur(3px);
  z-index: 1;
}

.caption-item.old-top {
  opacity: 0;
  transform: translate(-50%, -160%) scale(0.3) rotate(25deg);
  filter: blur(3px);
  z-index: 1;
}

.start-tip {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 12px 24px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  font-size: 14px;
  backdrop-filter: blur(8px);
  pointer-events: auto;
  z-index: 50;
}
</style>
