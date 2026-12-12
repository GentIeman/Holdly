import { ofetch } from "ofetch"

import { strapiOrigin, requestOptions } from "./config"

export type User = {
  blocked: boolean
  createdAt: string
  documentId: string
  email: string
  id: number
  username: string
}

export async function getCurrentUser(accessToken: string): Promise<User | null> {
  const {
    ok,
    status,
    _data: user
  } = await ofetch.raw<User>(strapiOrigin + "/api/users/me", {
    ...requestOptions,
    headers: { Authorization: `Bearer ${accessToken}` }
  })

  if (status === 401) return null
  if (!ok) throw new Error(`Strapi /api/users/me responded with ${status}`)

  return user && !user.blocked ? user : null
}