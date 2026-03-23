import { test as testBase } from 'vitest'
import { worker } from './mocks/browser'

export const test = testBase.extend<{
  worker: typeof worker
}>({
  worker: [
    // oxlint-disable-next-line no-empty-pattern
    async ({}, use) => {
      await worker.start({
        onUnhandledRequest: 'bypass',
      })

      await use(worker)

      worker.resetHandlers()
      worker.stop()
    },
    {
      auto: true,
    },
  ],
})
