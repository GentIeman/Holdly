import { Hono } from "hono"
import { ofetch } from "ofetch"
import qs from "qs"

import { getAccessToken } from "../utils/cookies"
import { httpError } from "../utils/errors"
import { strapiOrigin, requestOptions } from "../utils/config"
import { getCurrentUser } from "../utils/user"
import { validate } from "../utils/validation"
import { assertSafeExternalHttpUrl, isClientUrlError, readHtml } from "../utils/safeFetch"
import cleanMetaDataText from "../utils/cleanMetaDataText"
import {
  bookmarkBodySchema,
  bookmarkParamsSchema,
  linkMetadataQuerySchema
} from "../schemas/bookmarks"

const bookmarks = new Hono()

bookmarks.get("/bookmarks", async (ctx) => {
  const token = getAccessToken(ctx)

  if (!token) return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")

  const user = await getCurrentUser(token)

  if (!user) return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")

  const queryString = qs.stringify(
    {
      fields: ["title", "description", "createdAt", "link", "preview"],
      sort: ["createdAt:desc"],
      filters: {
        user: {
          documentId: {
            $eq: user.documentId
          }
        }
      }
    },
    { encodeValuesOnly: true }
  )

  const res = await ofetch.raw(strapiOrigin + `/api/bookmarks?${queryString}`, {
    ...requestOptions,
    headers: { Authorization: `Bearer ${token}` }
  })

  if (!res.ok) {
    if (res.status === 401) {
      return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
    }

    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  const { data } = res._data

  return ctx.json(data)
})

bookmarks.post("/bookmark", validate("json", bookmarkBodySchema), async (ctx) => {
  const token = getAccessToken(ctx)

  if (!token) {
    return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
  }

  const user = await getCurrentUser(token)

  if (!user) {
    return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
  }

  const body = ctx.req.valid("json")

  const res = await ofetch.raw(strapiOrigin + "/api/bookmarks", {
    ...requestOptions,
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: { data: { ...body, user: user.documentId } }
  })

  if (!res.ok) {
    if (res.status === 401) {
      return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
    }

    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  const { data } = res._data

  return ctx.json(data)
})

bookmarks.delete("/bookmark/:id", validate("param", bookmarkParamsSchema), async (ctx) => {
  const token = getAccessToken(ctx)

  if (!token) {
    return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
  }

  const { id } = ctx.req.valid("param")

  const res = await ofetch.raw(strapiOrigin + `/api/bookmarks/${id}`, {
    ...requestOptions,
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  })

  if (!res.ok) {
    if (res.status === 401) {
      // Strapi returns 401 when the token is invalid or expired
      return httpError(ctx, 401, "UNAUTHORIZED", "Unauthorized")
    }

    return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
  }

  return ctx.body(null, 204)
})

bookmarks.get("/link-metadata", validate("query", linkMetadataQuerySchema), async (ctx) => {
  const { url } = ctx.req.valid("query")

  try {
    const safeUrl = await assertSafeExternalHttpUrl(url)
    const res = await ofetch.raw(safeUrl.toString(), {
      redirect: "manual",
      ignoreResponseError: true,
      responseType: "stream",
      signal: AbortSignal.timeout(5_000),
      headers: {
        "user-agent": "HoldlyMetadataBot/1.0",
        accept: "text/html,application/xhtml+xml"
      }
    })
    const html = await readHtml(res)

    const title =
      cleanMetaDataText(html.match(/<meta property="og:title" content="(.*?)"/)?.[1]) ||
      cleanMetaDataText(html.match(/<title>(.*?)<\/title>/)?.[1])

    const description =
      cleanMetaDataText(html.match(/<meta property="og:description" content="(.*?)"/)?.[1]) ||
      cleanMetaDataText(html.match(/<meta name="description" content="(.*?)"/)?.[1])

    const preview = html.match(/<meta property="og:image" content="(.*?)"/)?.[1]

    const siteName = cleanMetaDataText(
      html.match(/<meta property="og:site_name" content="(.*?)"/)?.[1]
    )

    return ctx.json({
      title,
      description: description || undefined,
      preview: preview?.trim() || undefined,
      siteName: siteName || undefined
    })
  } catch (error) {
    if (isClientUrlError(error)) {
      return httpError(ctx, 400, "VALIDATION_ERROR", "Invalid URL")
    }
    return httpError(ctx, 500, "FETCH_FAILED", "Unable to fetch the link")
  }
})

export default bookmarks