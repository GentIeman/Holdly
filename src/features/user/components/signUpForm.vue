<template>
  <HForm
    class="form"
    :schema="schema"
    @submit="handleSubmit"
  >
    <h1 class="title">Sign Up</h1>
    <HInput
      v-model="state.username"
      label="Username"
      name="username"
      size="md"
      required
      placeholder="Your username"
      autocomplete="username"
    />
    <HInput
      v-model="state.email"
      label="Email"
      name="email"
      size="md"
      required
      placeholder="mail@example.com"
      autocomplete="email"
    />
    <HInputPassword
      v-model="state.password"
      label="Password"
      size="md"
      name="password"
      required
      placeholder="Enter password"
    />
    <HButton
      size="md"
      variant="solid"
      type="submit"
      label="Sign up"
    />
  </HForm>
</template>

<script setup lang="ts">
import { ref } from "vue"
import { useRouter } from "vue-router"

import * as z from "zod"
import { useNotifications } from "@vuetify/v0"

import HButton from "@/components/ui/HButton.vue"
import HForm from "@/components/ui/form/HForm.vue"
import HInput from "@/components/ui/form/HInput.vue"
import HInputPassword from "@/components/ui/form/HInputPassword.vue"
import { api, getErrorMessage } from "@/utils/api"
import { errorMessages } from "@/utils/errorMessages"
import { type User, useUserStore } from "@/features/user/stores/user"

const schema = z.object({
  username: z.string().min(6, "Username must be at least 6 characters long"),
  email: z
    .email("Please enter a valid email address")
    .min(6, "Email must be at least 6 characters long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(128, "Password must be at most 128 characters long")
})

const state = ref({
  email: "",
  password: "",
  username: ""
})

const notifications = useNotifications()
const router = useRouter()
const userStore = useUserStore()

type RegisterResponse = {
  user: User
}

async function handleSubmit({ valid }: { valid: boolean }) {
  if (!valid) return

  try {
    const data = await api<RegisterResponse>("/api/register", {
      method: "POST",
      body: {
        email: state.value.email,
        password: state.value.password,
        username: state.value.username
      }
    })

    userStore.user = data.user
    await router.push("/")
  } catch (cause) {
    notifications.send({
      subject: getErrorMessage(cause, errorMessages.auth),
      severity: "error"
    })
  }
}
</script>

<style scoped>
.form {
  display: grid;
  gap: 1rem;

  .title {
    font-size: 1.25rem;
    font-weight: 600;
    text-align: center;
  }
}
</style>