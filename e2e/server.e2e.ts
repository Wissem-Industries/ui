import { connect } from 'node:net'
import { expect, test } from '@playwright/test'

/** First line of the answer to a request that only announces its body. */
const answerTo = (base: string, size: number) =>
  new Promise<string>((resolve, reject) => {
    const { hostname, port } = new URL(base)
    const socket = connect(Number(port), hostname, () =>
      socket.write(`POST / HTTP/1.1\r\nHost: ${hostname}\r\nContent-Length: ${size}\r\n\r\n`),
    )
    socket.once('data', (data) => {
      resolve(data.toString().split('\r\n')[0] ?? '')
      socket.destroy()
    })
    socket.once('error', reject)
  })

test('a request body over the limit is refused without being read', async ({
  baseURL,
  request,
}) => {
  const limit = 1024 * 1024
  expect((await request.post('/', { data: Buffer.alloc(limit) })).status()).toBe(200)
  expect(await answerTo(baseURL ?? '', limit + 1)).toContain(' 413 ')
})
