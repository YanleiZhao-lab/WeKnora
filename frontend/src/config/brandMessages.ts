/** Personalize UI copy before interpolation, keeping API names and URLs intact. */
export function brandMessages(
  messages: Record<string, unknown>,
  name: string,
): Record<string, unknown> {
  function visit(value: unknown): unknown {
    if (typeof value === 'string') {
      return value.replace(/(?<![\w/:.-])WeKnora(?![\w/.-]|\s*Cloud)/g, () => name)
    }
    if (Array.isArray(value)) {
      return value.map(visit)
    }
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)]))
    }
    return value
  }
  return visit(messages) as Record<string, unknown>
}
