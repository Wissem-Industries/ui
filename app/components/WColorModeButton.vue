<script setup lang="ts">
import { revealTheme } from '../light/behaviors'

withDefaults(defineProps<{ label?: string }>(), {
  label: 'Toggle color mode',
})

const colorMode = useColorMode()
const button = useTemplateRef<{ $el: HTMLElement }>('button')

function toggle(event: MouseEvent) {
  const element = button.value?.$el
  if (!element) return
  return revealTheme(event, element, async () => {
    colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
    await nextTick()
  })
}
</script>

<template>
  <UButton
    ref="button"
    :aria-label="label"
    color="neutral"
    variant="ghost"
    size="sm"
    data-wi-theme
    class="size-11 justify-center rounded-full p-0 sm:size-9"
    @click="toggle"
  >
    <UIcon name="i-ri-moon-line" class="size-4.5 dark:hidden" aria-hidden="true" />
    <UIcon name="i-ri-sun-line" class="hidden size-4.5 dark:block" aria-hidden="true" />
  </UButton>
</template>
