<script setup lang="ts">
const cards = [
  { id: 'a', kind: 'web', title: 'Site' },
  { id: 'b', kind: 'tool', title: 'Outil' },
  { id: 'c', kind: 'web', title: 'Application' },
]
const filters = [
  { value: 'all', label: 'Tout' },
  { value: 'web', label: 'Web' },
  { value: 'tool', label: 'Outils' },
]
</script>

<template>
  <UContainer class="space-y-10 py-24">
    <WPageHeader
      title="Page servie sans Vue"
      description="Règle noScripts : le rendu de Nuxt, et un petit script à la place de Vue."
    />
    <UButton label="Afficher un message" data-wi-say="Message" data-wi-text="Sans Vue." />
    <div role="group" aria-label="Filtre" data-wi-filter="cards" class="flex gap-1">
      <UButton
        v-for="(filter, index) in filters"
        :key="filter.value"
        :label="filter.label"
        :data-value="filter.value"
        :aria-pressed="index === 0"
        :color="index === 0 ? 'primary' : 'neutral'"
        :variant="index === 0 ? 'soft' : 'ghost'"
      />
    </div>
    <div id="cards" class="grid gap-4">
      <WGlassCard
        v-for="(card, index) in cards"
        :key="card.id"
        v-reveal="index"
        :data-wi-item="card.kind"
        class="min-h-96"
      >
        {{ card.title }}
      </WGlassCard>
    </div>
    <WLightToasts />
  </UContainer>
</template>
