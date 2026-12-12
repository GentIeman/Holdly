import { FetchError, ofetch, type FetchOptions } from "ofetch"

import type { ErrorMessages } from "./errorMessages"

const client = ofetch.create({
  baseURL: import.meta.env.VITE_API_BASE,
  credentials: "include"
})

const authPaths = new Set(["/api/login", "/api/register", "/api/refresh"])

let refreshRequest: Promise<unknown> | null = null

function refreshSession() {
  return (refreshRequest ??= client("/api/refresh", { method: "POST" }).finally(() => {
    refreshRequest = null
  }))
}

export async function api<T = unknown>(
  path: string,
  options: FetchOptions<"json"> = {}
): Promise<T> {
  try {
    return await client<T>(path, options)
  } catch (error) {
    if (!(error instanceof FetchError) || error.status !== 401 || authPaths.has(path)) throw error
    await refreshSession()
    return client<T>(path, options)
  }
}

export function getErrorCode(error: unknown): string {
  if (!(error instanceof FetchError)) return "UNKNOWN"

  const code = error.data?.error?.code

  return typeof code === "string" ? code : "UNKNOWN"
}

export function getErrorMessage(error: unknown, messages: ErrorMessages): string {
  const code = getErrorCode(error)
  const message = Object.hasOwn(messages, code) ? messages[code] : undefined

  return typeof message === "string" ? message : messages.FALLBACK
}