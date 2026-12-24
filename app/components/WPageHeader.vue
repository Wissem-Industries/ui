<script setup lang="ts">
/**
 * Page title with a short eyebrow, an optional description and actions on the right, or under
 * the text when the screen is too narrow for both.
 */
withDefaults(defineProps<{ eyebrow?: string; title: string; description?: string }>(), {
  eyebrow: undefined,
  description: undefined,
})
</script>

<template>
  <header class="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 sm:items-end sm:gap-x-6">
    <div class="min-w-0 flex-1 basis-60">
      <p v-if="eyebrow" class="text-xs font-semibold uppercase tracking-widest text-primary">{{ eyebrow }}</p>
      <h1 class="mt-1 text-pretty text-2xl font-semibold tracking-tight text-highlighted sm:text-3xl">{{ title }}</h1>
      <p v-if="description" class="mt-2 max-w-prose text-pretty text-sm leading-6 text-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.default" class="flex max-w-full flex-wrap items-center gap-2">
      <slot />
    </div>
  </header>
</template>
