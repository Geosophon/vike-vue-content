<script lang="ts">
// Accesses window at module scope — importing this module on the server throws
const ua = window.navigator.userAgent
</script>

<script lang="ts" setup>
const userAgent = ua
</script>

<template>
  <div>Current browser UA: {{ userAgent }}</div>
</template>
