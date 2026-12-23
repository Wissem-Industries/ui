<!-- Messages of the pages served without Vue: the region and the model filled by the light script. -->
<template>
  <div
    data-wi-toasts
    role="status"
    aria-live="polite"
    class="fixed right-4 bottom-4 z-100 flex w-[calc(100%-2rem)] flex-col gap-2 sm:w-96"
  />
  <component :is="'template'" data-wi-toast>
    <div
      class="wi-glass flex gap-2.5 rounded-xl p-4 data-[color=error]:ring data-[color=error]:ring-error/50 motion-safe:animate-[wi-glass-in_260ms_var(--wi-ease-spring)]"
    >
      <div class="min-w-0 flex-1">
        <p data-title class="text-sm font-medium text-highlighted" />
        <p data-text class="mt-1 text-sm text-muted" />
      </div>
    </div>
  </component>
</template>
