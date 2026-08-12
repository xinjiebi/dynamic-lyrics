<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import song0Audio from '@/assets/audio/2U - David Guetta、Justin Bieber.mp3'
import song0Lrc from '@/assets/audio/2U - David Guetta、Justin Bieber.lrc?raw'
import song0Bg from '@/assets/bg/bg01/bg.jpg'
import song0BgBlur from '@/assets/bg/bg01/bgBlur.jpg'
import song1Audio from '@/assets/audio/我是不是你最疼爱的人-半吨兄弟.mp3'
import song1Lrc from '@/assets/audio/我是不是你最疼爱的人-半吨兄弟-歌词.lrc?raw'
import song1Bg from '@/assets/bg/bg02/bg.jpg'
import song1BgBlur from '@/assets/bg/bg02/bgBlur.jpg'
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
  { audio: song0Audio, lrc: song0Lrc, bgNormal: song0Bg, bgBlur: song0BgBlur },
  { audio: song1Audio, lrc: song1Lrc, bgNormal: song1Bg, bgBlur: song1BgBlur },
]

const currentSongIndex = ref(0)

const audioSrc = computed(() => songs[currentSongIndex.value].audio)
const bgNormal = computed(() => songs[currentSongIndex.value].bgNormal)
const bgBlur = computed(() => songs[currentSongIndex.value].bgBlur)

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

function getFontSize(text: string): number {
  const length = text.length
  if (length <= 12) return 1.625
  if (length <= 24) return 1.375
  if (length <= 36) return 1.125
  return 1
}

function lyricClass(index: number): string {
  if (currentIndex.value < 0) return 'far-next'
  const diff = index - currentIndex.value
  if (diff < 0) return 'far-prev'
  if (diff === 0) return 'active'
  if (diff === 1) return 'next'
  return 'far-next'
}

function lyricStyle(index: number) {
  const diff = index - currentIndex.value
  const baseSize = getFontSize(lyrics.value[index]?.text || '')
  const size = diff === 0 ? baseSize * 1.25 : baseSize
  return {
    transitionDelay: diff === 0 ? '0ms' : `${Math.abs(diff) * 40}ms`,
    fontSize: `${size}rem`,
  }
}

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
  <div class="style05-figma">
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
      class="style05-content"
      @click="pausePlay"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
    >
      <div class="lyric-stage">
        <div class="lyric-list">
          <div
            v-for="(line, index) in lyrics"
            :key="index"
            class="lyric-line"
            :class="lyricClass(index)"
            :style="lyricStyle(index)"
          >
            {{ line.text }}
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
  --bg-color: #060608;
}

.style05-figma {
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

.style05-content {
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.lyric-stage {
  position: relative;
  width: 100%;
  height: 60vh;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateY(-40px);
  z-index: 10;
}

.lyric-list {
  position: relative;
  width: 80vw;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.lyric-line {
  position: absolute;
  width: 100%;
  font-weight: 800;
  line-height: 1.4;
  text-align: center;
  color: #ffffff;
  white-space: normal;
  word-break: break-word;
  opacity: 0;
  transform: translateY(60px) scale(0.92);
  filter: blur(2px);
  transition:
    opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.6s cubic-bezier(0.4, 0, 0.2, 1),
    filter 0.6s ease,
    text-shadow 0.5s ease;
  will-change: transform, opacity, filter;
  pointer-events: none;
}

.lyric-line.prev,
.lyric-line.next {
  opacity: 0.35;
  transform: translateY(0) scale(0.88);
  filter: blur(1px);
  font-size: 20px;
}

.lyric-line.prev {
  transform: translateY(-56px) scale(0.88);
}

.lyric-line.next {
  transform: translateY(56px) scale(0.88);
}

.lyric-line.active {
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);
  text-shadow: 0 0 2px rgba(0, 0, 0, 0.5);
  z-index: 10;
}

.lyric-line.far-prev {
  opacity: 0;
  transform: translateY(-100px) scale(0.8);
  filter: blur(4px);
}

.lyric-line.far-next {
  opacity: 0;
  transform: translateY(100px) scale(0.8);
  filter: blur(4px);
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
