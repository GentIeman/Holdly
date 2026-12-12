export const strapiOrigin = import.meta.env.VITE_STRAPI_ORIGIN || "http://localhost:1337"
export const frontendOrigin = import.meta.env.VITE_FRONTEND_ORIGIN || "http://localhost:3000"

export const requestOptions = {
  timeout: 10_000,
  retry: false,
  ignoreResponseError: true
} as const