import { defineNitroPlugin, useRuntimeConfig } from 'nitropack/runtime'

type Serve = (options: Record<string, unknown>) => unknown

/**
 * Nitro's Bun server reads a whole request body before any route sees it, up to Bun's own limit
 * of 128 MB: a few large requests to any address were enough to fill the memory of the machine.
 * Nitro has no option for it, so the limit is given to `Bun.serve`, which answers 413 without
 * reading. Plugins run before the server starts.
 */
export default defineNitroPlugin(() => {
  const { Bun } = globalThis as { Bun?: { serve: Serve } }
  if (!Bun) return
  const maxRequestBodySize = Number(useRuntimeConfig().wiMaxBodyBytes)
  const serve = Bun.serve
  Bun.serve = (options) => serve({ maxRequestBodySize, ...options })
})
