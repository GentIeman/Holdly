<template>
  <Dialog.Root v-model="isOpen">
    <Dialog.Activator
      v-if="$slots.trigger"
      renderless
    >
      <template #default="{ attrs }">
        <slot
          name="trigger"
          :attrs="attrs"
        />
      </template>
    </Dialog.Activator>
    <Dialog.Content :class="$style.dialog">
      <header :class="$style.header">
        <div
          v-if="title || description"
          :class="$style.heading"
        >
          <h2
            v-if="title"
            :class="$style.title"
          >
            {{ title }}
          </h2>
          <p
            v-if="description"
            :class="$style.description"
          >
            {{ description }}
          </p>
        </div>
        <Dialog.Close :class="$style.close">
          <HIcon icon="tabler-x" />
        </Dialog.Close>
      </header>
      <slot name="body" />
      <footer
        v-if="$slots.footer || $slots.default"
        :class="$style.footer"
      >
        <slot name="footer" />
        <slot />
      </footer>
    </Dialog.Content>
  </Dialog.Root>
</template>

<script setup lang="ts">
import { watch } from "vue"
import { Dialog } from "@vuetify/v0"
import HIcon from "./HIcon.vue"

export type HModalProps = {
  title?: string
  description?: string
}

defineProps<HModalProps>()

const isOpen = defineModel<boolean>({ default: false })

const emits = defineEmits<{
  close: []
}>()

watch(isOpen, (value) => {
  if (!value) emits("close")
})
</script>

<style module>
.dialog {
  padding: var(--spacing-3xl);
  width: min(90vw, 28rem);
  max-height: min(90vh, 40rem);
  color: var(--color-zinc-200);
  border: 1px solid var(--color-zinc-700);
  border-radius: var(--radius-lg);
  background: var(--color-zinc-900);

  &::backdrop {
    background: rgba(0, 0, 0, 0.6);
    animation: backdrop-in 200ms ease;
  }

  .header {
    display: flex;
    align-items: flex-start;
    gap: var(--spacing-xl);
    margin-bottom: var(--spacing-3xl);

    .heading {
      display: grid;
      flex: 1;
      gap: var(--spacing-sm);
      min-width: 0;
    }

    .title {
      font-size: var(--font-size-lg);
    }

    .description {
      font-size: var(--font-size-sm);
      color: var(--color-zinc-400);
    }

    .close {
      display: grid;
      flex-shrink: 0;
      place-items: center;
      margin-left: auto;
      padding: var(--spacing-sm);
      color: var(--color-zinc-400);
      border: 1px solid transparent;
      border-radius: var(--radius-md);
      background: transparent;
      transition: background-color 0.3s ease-out;
      cursor: pointer;

      &:hover {
        color: var(--color-zinc-100);
        background: var(--color-zinc-800);
      }
    }
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    margin-top: var(--spacing-3xl);
  }
}

@keyframes backdrop-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}
</style>