<template>
  <div class="node-wrapper" :class="statusClass">
    <div class="node-label">
      {{ label }}
    </div>
    <div class="node-type">
      {{ type }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true
  },
  status: {
    type: String,
    required: true
  }
})

// 상태 값에 따른 스타일 클래스 정의
const statusClass = computed(() => {
  switch (props.status) {
    case 'Normal':
      return 'status-normal'
    case 'Error':
      return 'status-error'
    default:
      return ''
  }
})
</script>

<style scoped>
.node-wrapper {
  padding: 12px;
  border-radius: 8px;
  background-color: #f9f9f9;
  border: 2px solid #ccc;
  width: 180px;
  text-align: center;
}

.node-label {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.node-type {
  font-size: 12px;
  color: #777;
  margin-top: 4px;
}

.status-normal {
  border-color: green;
}

.status-error {
  border-color: red;
}
</style>
