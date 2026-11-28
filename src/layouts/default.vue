<template>
  <div>
    <HHeader />
    <main class="main">
      <slot />
    </main>
    <HContainer class="bottom-bar">
      <AddBookmarkModal v-if="bookmarkLength > 0" />
    </HContainer>
  </div>
</template>
<script setup lang="ts">
import { storeToRefs } from "pinia"

import HHeader from "@/components/layout/HHeader.vue"
import HContainer from "@/components/ui/HContainer.vue"
import AddBookmarkModal from "@/features/bookmark/components/AddBookmarkModal.vue"
import { useBookmarkStore } from "@/features/bookmark/stores/bookmark"

const { bookmarkLength } = storeToRefs(useBookmarkStore())
</script>

<style scoped>
.main {
  margin: auto;
  padding: 0 var(--spacing-lg);
  width: 100%;
  max-width: var(--container-xl);
}

.bottom-bar {
  display: grid;
  place-items: center;
  position: fixed;
  bottom: 0;
  padding-block: 1.25rem;
  width: 100%;
  background: linear-gradient(to bottom, transparent, var(--color-zinc-950));

  @media (min-width: 640px) {
    display: none;
  }
}
</style>