<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import song0Audio from '@/assets/audio/2U - David Guetta、Justin Bieber.mp3'
import song0Lrc from '@/assets/audio/2U - David Guetta、Justin Bieber.lrc?raw'
import song0Bg from '@/assets/bg/bg01/bg.jpg'
import song0BgBlur from '@/assets/bg/bg01/bgBlur.jpg'
import song1Audio from '@/assets/audio/我是不是你最疼爱的人-半吨兄弟.mp3'
import song1Lrc from '@/assets/audio/我是不是你最疼爱的人-半吨兄弟-歌词.lrc?raw'
import song1Bg from '@/assets/bg/bg02/bg.jpg'
import song1BgBlur from '@/assets/bg/bg02/bgBlur.jpg'
import underBg from '@/assets/underBg/under01.png'
const router = useRouter()
const audioRef = ref<HTMLAudioElement | null>(null)
const currentIndex = ref(-1)
const isPlaying = ref(false)
const showStartTip = ref(true)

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
    lines.push({ time, text: lyricText })
  })
  return lines
}

const parsedLyrics = ref<LyricLine[]>(parseLrc(songs[currentSongIndex.value].lrc))
const lyrics = computed(() => parsedLyrics.value)

interface StageLyric {
  id: number
  text: string
  track: number
  isHorizontal: boolean
  active: boolean
  outgoing: boolean
  tilt: number
  start: number
  target: number
  end: number
}

const stageLyrics = ref<StageLyric[]>([])
let lyricIdSeed = 0
const lyricTimers = new Set<number>()

function getRandom(min: number, max: number) {
  return Math.random() * (max - min) + min
}

function addStageLyric(text: string) {
  const track = Math.floor(Math.random() * 4)
  const isHorizontal = track === 0 || track === 1
  const tilt = getRandom(-8, 8)
  const id = lyricIdSeed++

  let start = 0
  let target = 0
  let end = 0

  if (isHorizontal) {
    const dir = Math.random() > 0.5 ? 1 : -1
    start = dir > 0 ? -350 : 350
    target = getRandom(-30, 30)
    end = dir > 0 ? 350 : -350
  } else {
    const dir = Math.random() > 0.5 ? 1 : -1
    start = dir > 0 ? -350 : 350
    target = getRandom(-30, 30)
    end = dir > 0 ? 350 : -350
  }

  const item: StageLyric = {
    id,
    text,
    track,
    isHorizontal,
    active: false,
    outgoing: false,
    tilt,
    start,
    target,
    end,
  }

  stageLyrics.value.push(item)

  // 下一帧激活，触发滑入动画
  requestAnimationFrame(() => {
    const found = stageLyrics.value.find((l) => l.id === id)
    if (found) found.active = true
  })

  // 停留后滑出
  const t1 = window.setTimeout(() => {
    const found = stageLyrics.value.find((l) => l.id === id)
    if (found) {
      found.active = false
      found.outgoing = true
    }
  }, 1800)

  // 移除节点
  const t2 = window.setTimeout(() => {
    stageLyrics.value = stageLyrics.value.filter((l) => l.id !== id)
  }, 2600)

  lyricTimers.add(t1)
  lyricTimers.add(t2)
}

watch(currentIndex, (index) => {
  if (index >= 0 && index < lyrics.value.length) {
    addStageLyric(lyrics.value[index].text)
  }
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

function loadSong(index: number) {
  currentSongIndex.value = index
  parsedLyrics.value = parseLrc(songs[index].lrc)
  currentIndex.value = -1
  stageLyrics.value = []
  lyricTimers.forEach((t) => clearTimeout(t))
  lyricTimers.clear()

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
  lyricTimers.forEach((t) => clearTimeout(t))
  lyricTimers.clear()
})

function lineGlowClass(track: number) {
  return stageLyrics.value.some((l) => l.active && l.track === track) ? 'glow' : ''
}

function lyricStyle(item: StageLyric) {
  const yPos = item.track === 0 ? '33%' : '66%'
  const xPos = item.track === 2 ? '33%' : '66%'

  if (item.isHorizontal) {
    return {
      top: yPos,
      left: '50%',
      transform: item.active
        ? `translate(calc(-50% + ${item.target}px), -50%) translateZ(30px) rotateY(${item.tilt}deg)`
        : item.outgoing
          ? `translate(calc(-50% + ${item.end}px), -50%) translateZ(-100px) rotateY(${item.tilt * 2}deg)`
          : `translate(calc(-50% + ${item.start}px), -50%) translateZ(-50px) rotateY(${item.tilt}deg)`,
    }
  }

  return {
    left: xPos,
    top: '50%',
    transform: item.active
      ? `translate(-50%, calc(-50% + ${item.target}px)) translateZ(30px) rotateX(${item.tilt}deg)`
      : item.outgoing
        ? `translate(-50%, calc(-50% + ${item.end}px)) translateZ(-100px) rotateX(${item.tilt * 2}deg)`
        : `translate(-50%, calc(-50% + ${item.start}px)) translateZ(-50px) rotateX(${item.tilt}deg)`,
  }
}
</script>

<template>
  <div class="style02-figma">
    <div
      :key="`bg-blur-${currentSongIndex}`"
      class="bg-layer bg-blur"
      :style="{ backgroundImage: `url(${bgBlur})` }"
    />

    <button class="back-btn" @click="goBack">←</button>

    <main
      class="style02-content"
      @click="pausePlay"
      @touchstart.passive="onTouchStart"
      @touchmove.passive="onTouchMove"
      @touchend="onTouchEnd"
    >
      <div class="stage">
        <div class="hashtag-container">
          <div class="line line-h top" :class="lineGlowClass(0)" />
          <div class="line line-h bottom" :class="lineGlowClass(1)" />
          <div class="line line-v left" :class="lineGlowClass(2)" />
          <div class="line line-v right" :class="lineGlowClass(3)" />

          <div
            v-for="item in stageLyrics"
            :key="item.id"
            class="lyric-item"
            :class="{ active: item.active, outgoing: item.outgoing }"
            :style="lyricStyle(item)"
          >
            {{ item.text }}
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
  </div>
</template>

<style scoped>
:root {
  --bg-color: #08080c;
  --grid-color: rgba(255, 255, 255, 0.2);
  --grid-glow: rgba(0, 229, 255, 0.4);
  --text-active: #ffffff;
  --text-glow: 0 0 15px rgba(0, 229, 255, 0.8), 0 0 30px rgba(0, 229, 255, 0.4);
}

.style02-figma {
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

.style02-content {
  position: relative;
  flex: 1;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stage {
  position: relative;
  width: 80vmin;
  height: 80vmin;
  max-width: 500px;
  max-height: 500px;
  perspective: 1000px;
  transform: translateY(-20%);
  z-index: 10;
}

.hashtag-container {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transform: rotateX(20deg) rotateY(-15deg) rotateZ(5deg);
}

.line {
  position: absolute;
  background: var(--grid-color);
  box-shadow: 0 0 8px var(--grid-color);
  transition: all 0.5s ease;
}

.line-h {
  width: 100%;
  height: 2px;
  left: 0;
}

.line-h.top {
  top: 33%;
}

.line-h.bottom {
  top: 66%;
}

.line-v {
  width: 2px;
  height: 100%;
  top: 0;
}

.line-v.left {
  left: 33%;
}

.line-v.right {
  left: 66%;
}

.line.glow {
  background: rgba(0, 229, 255, 0.1);
  box-shadow: 0 0 2px rgba(0, 229, 255, 0.1);
}

.lyric-item {
  position: absolute;
  font-size: 36px;
  font-weight: 800;
  line-height: 1.4;
  white-space: normal;
  word-break: break-word;
  text-align: center;
  max-width: 60vmin;
  max-height: 6lh;
  overflow: hidden;
  color: rgba(255, 255, 255, 0.2);
  opacity: 0;
  pointer-events: none;
  will-change: transform, opacity;
  transition:
    transform 0.7s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.4s ease,
    color 0.4s ease,
    text-shadow 0.4s ease;
}

.lyric-item.active {
  opacity: 1;
  color: #ffffff;
  text-shadow:
    0 0 10px rgba(0, 229, 255, 0.9),
    0 0 25px rgba(0, 150, 255, 0.7),
    0 0 45px rgba(0, 100, 255, 0.5);
  z-index: 10;
}

.lyric-item.outgoing {
  opacity: 0;
  transition: transform 0.8s ease-in, opacity 0.5s ease;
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
</style>
