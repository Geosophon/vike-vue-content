<script lang="ts">
// 模块顶层访问 window —— 若在服务端 import 该模块会直接抛错
const ua = window.navigator.userAgent
</script>

<script lang="ts" setup>
const userAgent = ua
</script>

<template>
  <div>当前浏览器 UA：{{ userAgent }}</div>
</template>
