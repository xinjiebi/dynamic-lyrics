<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goToStyle01() {
  router.push({ name: 'style01' })
}

function goToStyle02() {
  router.push({ name: 'style02' })
}

function goToStyle03() {
  router.push({ name: 'style03' })
}

function goToStyle04() {
  router.push({ name: 'style04' })
}

function goToStyle05() {
  router.push({ name: 'style05' })
}

function goToStyle06() {
  router.push({ name: 'style06' })
}

function goToStyle07() {
  router.push({ name: 'style07' })
}
</script>

<template>
  <div class="home">
    

    <main class="home-content">
      <div class="hero">
        <h1 class="title">vanso lrc design</h1>
        <p class="subtitle">动态歌词演示 后续不断的优化中</p>
        <p class="subtitle">页面中可以上下滑动操作，一首中文一首英文歌曲</p>
        <p class="subtitle">正常显示封面，到歌词的时候显示全屏歌词</p>
      </div>

      <van-button type="success" round block @click="goToStyle01">
        样式一
      </van-button>
      <van-button type="primary" round block @click="goToStyle02">
        样式二 功能去右侧布局
      </van-button>
      <van-button type="primary" round block @click="goToStyle03">
        样式三 功能区底部布局
      </van-button>
      <van-button type="primary" round block @click="goToStyle04">
        样式四 增加light样式参考
      </van-button>
      <van-button type="success" round block @click="goToStyle05">
        样式五
      </van-button>
      <van-button type="success" round block @click="goToStyle06">
        样式六
      </van-button>
      <van-button type="success" round block @click="goToStyle07">
        样式七
      </van-button>

    </main>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
}

.home-content {
  flex: 1;
  padding: 16px;
}

.hero {
  text-align: center;
  padding: 120px 0 40px 0;
}

.title {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #666;
}

.feature-list {
  margin-top: 24px;
}
</style>
