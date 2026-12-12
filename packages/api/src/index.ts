import { Hono } from "hono"
import { cors } from "hono/cors"
import { csrf } from "hono/csrf"
import { logger } from "hono/logger"
import { HTTPException } from "hono/http-exception"
import auth from "./routes/auth"
import bookmarks from "./routes/bookmarks"
import { httpError } from "./utils/errors"
import { frontendOrigin } from "./utils/config"

const app = new Hono()
app.use("*", async (ctx, next) => {
  ctx.header("Cache-Control", "no-store")
  await next()
})

app.use(
  "*",
  logger(),
  cors({
    origin: [frontendOrigin],
    credentials: true
  }),
  csrf({ origin: frontendOrigin })
)

app.route("/api", auth)
app.route("/api", bookmarks)

app.notFound((ctx) => httpError(ctx, 404, "NOT_FOUND", "Not found"))

app.onError((error, ctx) => {
  if (error instanceof HTTPException) {
    if (error.status === 400) return httpError(ctx, 400, "VALIDATION_ERROR", "Invalid request")

    if (error.status === 403) return httpError(ctx, 403, "FORBIDDEN", "Forbidden")
  }
  return httpError(ctx, 500, "INTERNAL_ERROR", "Internal server error")
})

export default app