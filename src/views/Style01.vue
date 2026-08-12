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
  x: number
  y: number
  z: number
  rotateAxis: 'X' | 'Y'
  rotateAngle: number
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

const xOffsets = [-220, 220, 0, 260, -260, 0]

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
      x: xOffsets[lines.length % xOffsets.length],
      y: lines.length % 2 === 0 ? -30 : 30,
      z: -lines.length * 700,
      rotateAxis: Math.random() > 0.4 ? 'Y' : 'X',
      rotateAngle: Math.random() > 0.5 ? 90 : -90,
    })
  })
  return lines
}

const parsedLyrics = ref<LyricLine[]>(parseLrc(songs[currentSongIndex.value].lrc))

const lyrics = computed(() => parsedLyrics.value)

const inLyricMode = computed(() => currentIndex.value >= 0 && currentIndex.value < lyrics.value.length - 1)

const cameraStyle = computed(() => {
  if (lyrics.value.length === 0) return {}
  const index = currentIndex.value >= 0 ? currentIndex.value : 0
  const line = lyrics.value[index]
  const camRotateY = line.x > 0 ? -3 : line.x < 0 ? 3 : 0
  const camRotateX = 2
  return {
    transform: `
      rotateX(${camRotateX}deg)
      rotateY(${camRotateY}deg)
      translate3d(${-line.x}px, ${-line.y - 40}px, ${-line.z + 380}px)
    `,
  }
})

function getFontSize(text: string): string {
  const length = text.length
  if (length <= 15) return '1.75rem'
  if (length <= 30) return '1.375rem'
  if (length <= 45) return '1.125rem'
  if (length <= 60) return '0.875rem'
  return '0.75rem'
}

function cardStyle(line: LyricLine, index: number) {
  const isActive = index === currentIndex.value
  const isDismissed = index < currentIndex.value

  let transform = `translate3d(calc(-50% + ${line.x}px), calc(-50% + ${line.y}px), ${line.z}px)`
  if (isDismissed) {
    transform += ` rotate${line.rotateAxis}(${line.rotateAngle}deg) translate3d(0, 0, -150px)`
  }

  return {
    transform,
    opacity: isActive ? 1 : 0,
    fontSize: getFontSize(line.text),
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
  // 同步进度条
  progress.value = Math.min(100, (time / audio.duration) * 100)
}

function startPlay() {
  const audio = audioRef.value
  if (!audio) return
  audio.play().then(() => {
    isPlaying.value = true
    showStartTip.value = false
  }).catch(() => {
    // 浏览器自动播放策略拦截，显示提示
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
  <div class="style01-figma">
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
      class="style01-content"
      @click="pausePlay"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
    >
      <div class="viewport">
        <div class="camera-world" :style="cameraStyle">
          <div
            v-for="(line, index) in lyrics"
            :key="index"
            class="lyric-card"
            :class="{ active: index === currentIndex, dismissed: index < currentIndex }"
            :style="cardStyle(line, index)"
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

    <!-- Figma 公共覆盖层 -->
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
  --bg-color: #040407;
  --text-active: #ffffff;
  --text-glow: 0 0 12px rgba(255, 255, 255, 0.9), 0 0 30px rgba(0, 180, 255, 0.5);
}

.style01-figma {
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

.style01-content {
  position: relative;
  flex: 1;
  overflow: hidden;
}

.viewport {
  position: absolute;
  inset: 0;
  perspective: 1000px;
  perspective-origin: 50% 50%;
  overflow: hidden;
}

.camera-world {
  position: absolute;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform;
}

.lyric-card {
  position: absolute;
  top: 50%;
  left: 50%;
  transform-style: preserve-3d;
  white-space: normal;
  word-break: break-word;
  max-width: 80vw;
  font-weight: 800;
  line-height: 1.4;
  text-align: left;
  color: #ffffff;
  letter-spacing: 2px;
  transition:
    transform 0.8s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.6s ease,
    color 0.4s ease,
    text-shadow 0.4s ease,
    font-size 0.4s ease;
  backface-visibility: hidden;
  will-change: transform, opacity;
}

.lyric-card.active {
  opacity: 1 !important;
  text-shadow: 0px 2px 10px rgba(0, 0, 0, 0.4);
}

.lyric-card.dismissed {
  opacity: 0 !important;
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
}
</style>
