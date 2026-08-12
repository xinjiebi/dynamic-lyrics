# dynamic-lyrics

移动端 Vue 3 项目模板，基于 Vite + TypeScript 构建。

## 技术栈

- Vue 3（组合式 API + `<script setup>`）
- TypeScript
- Vue Router 4
- Pinia
- Vant 4
- PostCSS（px 转 viewport 适配）

## 开发脚本

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## 移动端适配

项目已配置 `postcss-px-to-viewport-8-plugin`，设计稿宽度为 375px。在样式中直接使用 `px` 单位，构建时会自动转换为 `vw`。

## 目录结构

```
src/
  components/   # 公共组件
  router/       # 路由配置
  stores/       # Pinia 状态管理
  views/        # 页面视图
  App.vue       # 根组件
  main.ts       # 入口文件
  style.css     # 全局样式与移动端重置
```
