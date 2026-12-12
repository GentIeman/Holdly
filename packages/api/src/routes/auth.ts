import { Hono } from "hono"
import { ofetch } from "ofetch"

import { loginSchema, registerSchema } from "../schemas/auth"
import { clearAuthCookies, getAccessToken, getRefreshToken, setAuthCookies } from "../utils/cookies"
import { httpError } from "../utils/errors"
import { strapiOrigin, requestOptions } from "../utils/config"
import { getCurrentUser, type User } from "../utils/user"
import { validate } from "../utils/validation"

const auth = new Hono()

type AuthResponse = {
  jwt: string
  refreshToken: string
  user: User
}

auth.post("/login", validate("json", loginSchema), async (ctx) => {
  const body = ctx.req.valid("json")

  const { ok, _data: data } = await ofetch.raw<AuthResponse>(strapiOrigin + "/api/auth/local", {
    ...requestOptions,
    method: "POST",
    body
  })

  if (!ok) {
    return httpError(ctx, 401, "UNAUTHORIZED", "Invalid credentials")
  }

  if (!data) {
    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  setAuthCookies(ctx, { accessToken: data.jwt, refreshToken: data.refreshToken })

  return ctx.json({ user: data.user })
})

auth.post("/register", validate("json", registerSchema), async (ctx) => {
  const body = ctx.req.valid("json")

  const {
    ok,
    status,
    _data: data
  } = await ofetch.raw<AuthResponse>(strapiOrigin + "/api/auth/local/register", {
    ...requestOptions,
    method: "POST",
    body
  })

  if (!ok) {
    if (status === 400) {
      return httpError(ctx, 400, "VALIDATION_ERROR", "Unable to register")
    }

    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  if (!data) {
    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  setAuthCookies(ctx, { accessToken: data.jwt, refreshToken: data.refreshToken })

  return ctx.json({ user: data.user })
})

auth.get("/me", async (ctx) => {
  const token = getAccessToken(ctx)

  if (!token) return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")

  const user = await getCurrentUser(token)

  if (!user) return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")

  return ctx.json(user)
})

auth.post("/logout", (ctx) => {
  clearAuthCookies(ctx)

  return ctx.json({ ok: true })
})

auth.post("/refresh", async (ctx) => {
  const refreshToken = getRefreshToken(ctx)

  if (!refreshToken) {
    return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
  }

  const {
    ok,
    status,
    _data: data
  } = await ofetch.raw<AuthResponse>(strapiOrigin + "/api/auth/refresh", {
    ...requestOptions,
    method: "POST",
    body: { refreshToken }
  })

  if (!ok && status === 401) {
    clearAuthCookies(ctx)
    return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
  }

  if (!ok || !data) {
    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  setAuthCookies(ctx, {
    accessToken: data.jwt,
    refreshToken: data.refreshToken ?? refreshToken
  })

  return ctx.json({ ok: true })
})

export default auth