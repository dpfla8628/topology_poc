<template>
  <BaseEdge
    :id="id"
    :label="data.text"
  />
</template>


<script setup>

const props = defineProps({
  id: {
    type: String,
    required: true,
  },
  data: {
    type: Object,
    required: false,
  }
})
</script>

<script>
export default {
  inheritAttrs: false,
}
</script>