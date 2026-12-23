<script setup lang="ts">
import { wireMenu } from '../light/behaviors'

export interface WLocaleOption {
  code: string
  label: string
  /** Icon of the language, usually a Circle Flags icon. */
  icon: string
  /** Link to the same page in this language. Followed by the browser on a page without Vue. */
  to?: string
}

const props = defineProps<{
  locales: WLocaleOption[]
  current: string
  label: string
}>()

const emit = defineEmits<{ select: [code: string] }>()

const id = useId()
const instance = getCurrentInstance()
const menu = useTemplateRef<HTMLElement>('menu')
const currentLocale = computed(() => props.locales.find((locale) => locale.code === props.current))

onMounted(() => {
  const button = document.querySelector<HTMLElement>(`[popovertarget="${id}"]`)
  if (button && menu.value) wireMenu(button, menu.value)
})

function select(event: MouseEvent, locale: WLocaleOption) {
  if (event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  menu.value?.hidePopover()
  if (locale.code === props.current) return
  emit('select', locale.code)
  // The parent changes the language itself when it listens; otherwise the link is followed.
  if (locale.to && !instance?.vnode.props?.onSelect) navigateTo(locale.to)
}
</script>

<template>
  <div class="contents">
    <UButton
      :aria-label="`${current.toUpperCase()} — ${label}`"
      :popovertarget="id"
      aria-haspopup="menu"
      aria-expanded="false"
      color="neutral"
      variant="ghost"
      size="sm"
      class="h-11 justify-center gap-1.5 rounded-full px-2.5 font-mono text-[10px] sm:h-9"
    >
      <UIcon v-if="currentLocale" :name="currentLocale.icon" aria-hidden="true" class="size-3.5" />
      <span>{{ current.toUpperCase() }}</span>
      <UIcon name="i-ri-arrow-down-s-line" aria-hidden="true" class="size-3" />
    </UButton>
    <div
      :id="id"
      ref="menu"
      popover
      role="menu"
      :aria-label="label"
      class="fixed inset-auto m-0 min-w-44 rounded-xl p-1 wi-glass motion-safe:open:animate-[wi-glass-in_260ms_var(--wi-ease-spring)]"
    >
      <component
        :is="locale.to ? 'a' : 'button'"
        v-for="locale in locales"
        :key="locale.code"
        :href="locale.to"
        :hreflang="locale.to && locale.code"
        :type="locale.to ? undefined : 'button'"
        :data-wi-locale="locale.code"
        role="menuitem"
        class="flex w-full cursor-pointer items-center gap-1.5 rounded-lg p-1.5 text-left text-sm text-default outline-none hover:bg-elevated/50 focus:bg-elevated/50 focus:text-highlighted"
        @click="select($event, locale)"
      >
        <UIcon :name="locale.icon" aria-hidden="true" class="size-4" />
        <span class="flex-1">{{ locale.label }}</span>
        <UIcon
          v-if="locale.code === current"
          name="i-ri-check-line"
          aria-hidden="true"
          class="size-4"
        />
      </component>
    </div>
  </div>
</template>
