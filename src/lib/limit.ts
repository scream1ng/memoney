/** The account is full (409). Trying again can't help, so the message says what will and is shown as is. */
export class LimitError extends Error {}

export async function throwIfFull(r: Response): Promise<void> {
  if (r.status !== 409) return
  const body = (await r.json().catch(() => ({}))) as { error?: unknown }
  if (typeof body.error === 'string') throw new LimitError(body.error)
}
