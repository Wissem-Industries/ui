<script setup lang="ts">
export interface WSegment {
  label: string
  value: string
  icon?: string
}

/** Switch between a few views of the same list. It scrolls when the screen is too narrow. */
defineProps<{ items: WSegment[]; label: string }>()
const model = defineModel<string>({ required: true })

const group = useTemplateRef<HTMLElement>('group')

/** Brings the current view in sight, without moving the page. */
function showCurrent() {
  const current = group.value?.querySelector<HTMLElement>('[aria-pressed="true"]')
  if (group.value && current)
    group.value.scrollLeft =
      current.offsetLeft - (group.value.clientWidth - current.offsetWidth) / 2
}

onMounted(showCurrent)
watch(model, showCurrent, { flush: 'post' })
</script>

<template>
  <div
    ref="group"
    role="group"
    :aria-label="label"
    class="wi-segmented relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1"
  >
    <button
      v-for="s in items"
      :key="s.value"
      type="button"
      :aria-pressed="model === s.value"
      class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors duration-(--wi-duration-fast) focus-visible:outline-2 focus-visible:outline-primary sm:h-8"
      :class="model === s.value ? 'wi-control-on' : 'text-toned hover:text-highlighted'"
      @click="model = s.value"
    >
      <UIcon v-if="s.icon" :name="s.icon" class="size-4" aria-hidden="true" />
      {{ s.label }}
    </button>
  </div>
</template>

<style scoped>
.wi-segmented {
  scrollbar-width: none;
}

.wi-segmented::-webkit-scrollbar {
  display: none;
}
</style>
