import type { MiddlewareHandler } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { secureHeaders } from 'hono/secure-headers'

/** No other site may embed the app, and browsers stay on HTTPS. No CSP yet: it needs its own testing with inline styles, blob images and the service worker. */
export const securityHeaders = secureHeaders({ xFrameOptions: 'DENY', referrerPolicy: 'strict-origin-when-cross-origin' })

const jsonLimit = bodyLimit({ maxSize: 64 * 1024, onError: (c) => c.json({ error: 'Too large.' }, 413) })

/** Everything except camera/voice and receipt photos is small JSON; those two set their own, larger limits. */
export const apiBodyLimit: MiddlewareHandler = (c, next) =>
  /^\/api\/(parse(\/|$)|tx\/[^/]+\/photo$)/.test(c.req.path) ? next() : jsonLimit(c, next)
