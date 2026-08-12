<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'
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

const isEntering = ref(false)
const currentTextRef = ref<HTMLElement | null>(null)
const lyricGroupRef = ref<HTMLElement | null>(null)

/** 最大字号 2.5rem，对应默认 html 字体大小 16px 时为 40px */
const MAX_FONT_SIZE_PX = 40

/**
 * 当前歌词最大字号为 2.5rem；如果超过 5 行则逐步缩小字号。
 * 同时把当前字号同步到 CSS 变量，供上一句按 0.35 倍引用。
 */
function adjustCurrentFontSize() {
  nextTick(() => {
    const textEl = currentTextRef.value
    const groupEl = lyricGroupRef.value
    if (!textEl || !groupEl) return

    // 先重置为最大字号
    let fontSize = MAX_FONT_SIZE_PX
    textEl.style.fontSize = `${fontSize}px`
    groupEl.style.setProperty('--current-font-size', `${fontSize}px`)

    const lineHeight = parseFloat(getComputedStyle(textEl).lineHeight) || fontSize * 1.3
    const maxHeight = lineHeight * 5

    // 超过 5 行时逐像素缩小，最小 16px
    while (textEl.scrollHeight > maxHeight && fontSize > 16) {
      fontSize -= 1
      textEl.style.fontSize = `${fontSize}px`
      groupEl.style.setProperty('--current-font-size', `${fontSize}px`)
    }
  })
}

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

const currentText = computed(() => lyrics.value[currentIndex.value]?.text || '')
const prevText = computed(() => {
  if (currentIndex.value <= 0) return ''
  return lyrics.value[currentIndex.value - 1]?.text || ''
})

watch(currentIndex, () => {
  isEntering.value = true
  nextTick(() => {
    isEntering.value = false
    adjustCurrentFontSize()
  })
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
  <div class="style07-figma">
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
      class="style07-content"
      @click="pausePlay"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
    >
      <div ref="lyricGroupRef" class="lyric-group">
        <Transition name="prev">
          <div v-if="prevText" :key="`prev-${currentIndex}`" class="prev-line">
            <div class="lyric-text">{{ prevText }}</div>
          </div>
        </Transition>
        <div
          ref="currentTextRef"
          class="current-line"
          :class="{ entering: isEntering }"
        >
          <div class="lyric-text">{{ currentText }}</div>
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
}

.style07-figma {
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

.style07-content {
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding-left: 48px;
}

.lyric-group {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  width: calc(100% - 96px);
  z-index: 10;
  --current-font-size: 40px;
}

.lyric-text {
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: 1px;
  white-space: normal;
  word-break: break-word;
  overflow-wrap: break-word;
  color: #ffffff;
  text-align: left;
}

/* 上一句：整体缩小 0.85 倍后旋转 -90 度，位于当前句上方 */
.prev-line {
  position: absolute;
  left: 0;
  bottom: calc(80%);
  transform: scale(0.85) rotate(-90deg);
  transform-origin: left top;
  opacity: 0.15;
  z-index: 5;
  pointer-events: none;
}

.prev-line .lyric-text {
  font-size: var(--current-font-size);
  line-height: 1.3;
  max-height: 5lh;
  overflow: hidden;
}

/* 上一句进入动画：从小到 0.85 倍并旋转到位 */
.prev-enter-from {
  transform: scale(0.2) rotate(0deg);
  opacity: 0;
}

.prev-enter-to {
  transform: scale(0.85) rotate(-90deg);
  opacity: 0.15;
}

.prev-enter-active {
  transition: all 0.45s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

/* 当前句：最大字号 2.5rem，超过 5 行时由 JS 自动缩小 */
.current-line {
  position: relative;
  width: 100%;
  transition: all 0.38s cubic-bezier(0.18, 0.89, 0.32, 1.28);
  will-change: transform, opacity;
}

.current-line .lyric-text {
  font-size: 2.5rem;
  line-height: 1.3;
  max-height: 5lh;
}

/* 当前句入场动画：从下方快速弹入 */
.current-line.entering {
  transform: translateY(80%) scale(0.45) rotate(-4deg);
  opacity: 0;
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
