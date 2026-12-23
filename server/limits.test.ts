import { Hono } from 'hono'
import { expect, it } from 'vitest'
import { apiBodyLimit, securityHeaders } from './limits.ts'

const app = new Hono()
app.use('*', securityHeaders)
app.use('/api/*', apiBodyLimit)
app.all('*', async (c) => c.text(String((await c.req.text()).length)))
const send = (path: string) => app.request(path, { method: 'PUT', body: 'x'.repeat(64 * 1024 + 1) })

it('limits small-JSON routes, sign-in included, and leaves uploads to their own limits', async () => {
  for (const path of ['/api/auth/sign-in/social', '/api/tx/a', '/api/notes/a', '/api/categories', '/api/parsed']) expect((await send(path)).status).toBe(413)
  for (const path of ['/api/parse', '/api/parse/transcribe', '/api/tx/a/photo']) expect((await send(path)).status).toBe(200)
  expect((await app.request('/api/tx/a', { method: 'PUT', body: '{}' })).status).toBe(200)
})

it('blocks framing and sniffing, and keeps HTTPS', async () => {
  const { headers } = await app.request('/')
  expect(headers.get('x-frame-options')).toBe('DENY')
  expect(headers.get('x-content-type-options')).toBe('nosniff')
  expect(headers.get('strict-transport-security')).toContain('max-age=')
})
