import { createTestApp } from '#/tests/create-test-app'
import { getSessionURL } from '#/tests/mocks/handlers/auth'
import { test } from '#/tests/test-extend-msw'
import { http, HttpResponse } from 'msw'
import type { SetupWorker } from 'msw/browser'
import { describe, expect } from 'vitest'

function unauthenticated(worker: SetupWorker) {
  worker.use(http.get(getSessionURL, () => HttpResponse.json(null)))
}

describe('AuthForm', () => {
  test('renders login form on /sign-in', async ({ worker }) => {
    unauthenticated(worker)

    const app = await createTestApp({ initialRoute: '/sign-in' })

    await expect.element(app.getByText('Войти')).toBeVisible()
    await expect.element(app.getByLabelText('Email')).toBeVisible()
    await expect.element(app.getByRole('button', { name: 'Продолжить' })).toBeVisible()

    app.cleanup()
  })

  test('continue button is disabled when email is empty', async ({ worker }) => {
    unauthenticated(worker)

    const app = await createTestApp({ initialRoute: '/sign-in' })

    const button = app.getByRole('button', { name: 'Продолжить' })
    await expect.element(button).toBeDisabled()

    app.cleanup()
  })

  test('continue button enables after entering valid email', async ({ worker }) => {
    unauthenticated(worker)

    const app = await createTestApp({ initialRoute: '/sign-in' })

    const input = app.getByLabelText('Email')
    await input.fill('test@example.com')

    const button = app.getByRole('button', { name: 'Продолжить' })
    await expect.element(button).toBeEnabled()

    app.cleanup()
  })
})
