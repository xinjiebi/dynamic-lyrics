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
import underBg from '@/assets/underBg/under02.png'

// 批量导入 light 序列帧并按文件名排序
const lightModules = import.meta.glob('@/assets/light/*.webp', { eager: true, import: 'default' })
const lightFrames = Object.entries(lightModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, mod]) => mod as string)

const LIGHT_ANIMATION_START = 16 // 16s 开始
const LIGHT_ANIMATION_DURATION = 16000 // 持续 16s
const LIGHT_FRAME_INTERVAL = 125 // 每帧 125ms

const router = useRouter()
const audioRef = ref<HTMLAudioElement | null>(null)
const currentIndex = ref(-1)
const isPlaying = ref(false)
const showStartTip = ref(true)
const currentLightFrame = ref(0)
const showLightAnimation = ref(false)

let lightAnimationTimer: number | null = null
let lightStopTimer: number | null = null
let lightAnimationStarted = false

function buildLightSequence(): number[] {
  const forward = Array.from({ length: lightFrames.length }, (_, i) => i)
  const backward = forward.slice(1, -1).reverse()
  return [...forward, ...backward]
}

function startLightAnimation() {
  if (lightAnimationStarted || lightFrames.length === 0) return
  lightAnimationStarted = true
  showLightAnimation.value = true

  const sequence = buildLightSequence()
  let step = 0

  currentLightFrame.value = sequence[0]

  lightAnimationTimer = window.setInterval(() => {
    step = (step + 1) % sequence.length
    currentLightFrame.value = sequence[step]
  }, LIGHT_FRAME_INTERVAL)

  lightStopTimer = window.setTimeout(() => {
    stopLightAnimation()
  }, LIGHT_ANIMATION_DURATION)
}

function stopLightAnimation() {
  if (lightAnimationTimer) {
    clearInterval(lightAnimationTimer)
    lightAnimationTimer = null
  }
  if (lightStopTimer) {
    clearTimeout(lightStopTimer)
    lightStopTimer = null
  }
  showLightAnimation.value = false
  lightAnimationStarted = false
}

function resetLightAnimation() {
  stopLightAnimation()
  lightAnimationStarted = false
}

interface LyricLine {
  time: number
  text: string
  rotateY: number
  rotateZ: number
  scale: number
  outgoingRotateX: number
  outgoingRotateY: number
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
  text.replace(/^\uFEFF/, '').split('\n').forEach((line) => {
    const match = line.match(/^\[(\d{2}):(\d{2})\.(\d{1,3})\](.*)$/)
    if (!match) return
    const minutes = parseInt(match[1], 10)
    const seconds = parseInt(match[2], 10)
    const millis = parseInt(match[3].padEnd(3, '0'), 10)
    const lyricText = match[4].trim()
    if (!lyricText) return
    if (isMetadata(lyricText)) return
    const time = minutes * 60 + seconds + millis / 1000
    lines.push({
      time,
      text: lyricText,
      rotateY: getRandom(-18, 18),
      rotateZ: getRandom(-4, 4),
      scale: getRandom(1.05, 1.15),
      outgoingRotateX: getRandom(-15, 15),
      outgoingRotateY: getRandom(-25, 25),
    })
  })
  return lines
}

const parsedLyrics = ref<LyricLine[]>(parseLrc(songs[currentSongIndex.value].lrc))
const lyrics = computed(() => parsedLyrics.value)

function getRandom(min: number, max: number) {
  return Math.random() * (max - min) + min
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

  // 播放到 16s 时触发 light 序列动画
  if (time >= LIGHT_ANIMATION_START && !lightAnimationStarted) {
    startLightAnimation()
  }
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
  resetLightAnimation()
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

function loadSong(index: number) {
  currentSongIndex.value = index
  parsedLyrics.value = parseLrc(songs[index].lrc)
  currentIndex.value = -1
  resetLightAnimation()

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
  stopLightAnimation()
})

function lyricClass(index: number) {
  if (index === currentIndex.value) return 'active'
  if (index < currentIndex.value) return 'outgoing'
  return ''
}

function lyricStyle(index: number, line: LyricLine) {
  if (index === currentIndex.value) {
    return {
      transform: `translateY(0px) translateZ(0px) rotateY(${line.rotateY}deg) rotateZ(${line.rotateZ}deg) scale(${line.scale})`,
      opacity: 1,
      visibility: 'visible' as const,
    }
  }
  if (index < currentIndex.value) {
    return {
      transform: `translateY(-120px) translateZ(-150px) rotateX(${line.outgoingRotateX}deg) rotateY(${line.outgoingRotateY}deg)`,
      opacity: 0,
      visibility: 'visible' as const,
    }
  }
  return {
    transform: 'translateY(100px) translateZ(-50px)',
    opacity: 0,
    visibility: 'hidden' as const,
  }
}
</script>

<template>
  <div class="style04-figma">
    <div
      :key="`bg-blur-${currentSongIndex}`"
      class="bg-layer bg-blur"
      :style="{ backgroundImage: `url(${bgBlur})` }"
    />

    <button class="back-btn" @click="goBack">←</button>

    <main
      class="style04-content"
      @click="pausePlay"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
    >
      <div class="speaker-screen">
        <div class="lyric-container">
          <div
            v-for="(line, index) in lyrics"
            :key="index"
            class="lyric-line"
            :class="lyricClass(index)"
            :style="lyricStyle(index, line)"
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

    <img class="under-bg" :src="underBg" alt="under" />
    <img
      v-if="showLightAnimation"
      class="light-frame"
      :src="lightFrames[currentLightFrame]"
      alt="light"
    />
  </div>
</template>

<style scoped>
:root {
  --bg-color: #060608;
}

.style04-figma {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  background-color: var(--bg-color);
  background-image: radial-gradient(circle at center, #1a1a25 0%, #060608 70%);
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

.bg-blur {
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

.style04-content {
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.speaker-screen {
  position: relative;
  width: 85vw;
  height: 65vh;
  display: flex;
  justify-content: center;
  align-items: center;
  perspective: 1200px;
  perspective-origin: 50% 40%;
  transform: translateY(-80px);
  z-index: 10;
}

.lyric-container {
  position: relative;
  text-align: center;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transform-style: preserve-3d;
}

.lyric-line {
  position: absolute;
  font-size: 36px;
  font-weight: 800;
  white-space: normal;
  word-break: break-word;
  max-width: 80vw;
  text-align: center;
  color: #ffffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.8s ease, color 0.5s ease, text-shadow 0.5s ease;
  will-change: transform, opacity;
}

.lyric-line.active {
  opacity: 1;
  visibility: visible;
  color: #ffffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  z-index: 10;
}

.lyric-line.outgoing {
  opacity: 0;
  visibility: visible;
  color: #ffffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  transition: all 1s ease-out;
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

.under-bg {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  z-index: 20;
  pointer-events: none;
  object-fit: cover;
  object-position: bottom;
}

.light-frame {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: 5;
  pointer-events: none;
}
</style>
