import { useAuthFormStore } from '#/stores/auth-form-store'
import { createTestApp } from '#/tests/create-test-app'
import { getSessionURL } from '#/tests/mocks/handlers/auth'
import { test } from '#/tests/test-extend-msw'
import { http, HttpResponse } from 'msw'
import type { SetupWorker } from 'msw/browser'
import { beforeEach, describe, expect } from 'vitest'
import { page } from 'vitest/browser'

function unauthenticated(worker: SetupWorker) {
  worker.use(http.get(getSessionURL, () => HttpResponse.json(null)))
}

beforeEach(() => {
  useAuthFormStore.getState().reset()
})

describe('Auth pages', () => {
  test('logs in with email and password', async ({ worker }) => {
    unauthenticated(worker)
    const app = await createTestApp({ initialRoute: '/sign-in' })

    // Step 1: enter email
    await page.getByLabelText('Email').fill('test@example.com')
    await page.getByRole('button', { name: 'Продолжить' }).click()

    // Step 2: choose password method
    await expect.element(page.getByText('Выберите способ')).toBeVisible()
    await page.getByRole('button', { name: /Пароль/ }).click()

    // Step 3: enter password and submit
    await expect.element(page.getByText('Введите пароль')).toBeVisible()
    await page.getByLabelText('Пароль').fill('password123')
    await page.getByRole('button', { name: 'Войти' }).click()

    // Wait for sign-in to complete and navigate away from auth
    await expect.element(page.getByText('Введите пароль')).not.toBeInTheDocument()

    app.cleanup()
  })

  test('logs in with email and OTP', async ({ worker }) => {
    unauthenticated(worker)
    const app = await createTestApp({ initialRoute: '/sign-in' })

    // Step 1: enter email
    await page.getByLabelText('Email').fill('test@example.com')
    await page.getByRole('button', { name: 'Продолжить' }).click()

    // Step 2: choose OTP method
    await expect.element(page.getByText('Выберите способ')).toBeVisible()
    await page.getByRole('button', { name: /Код по email/ }).click()

    // Step 3: OTP input visible
    await expect.element(page.getByText('Введите код')).toBeVisible()
    await expect.element(page.getByText('Мы отправили 6-значный код на вашу почту')).toBeVisible()

    app.cleanup()
  })

  test('registers a new account', async ({ worker }) => {
    unauthenticated(worker)
    const app = await createTestApp({ initialRoute: '/sign-up' })

    await expect.element(page.getByText('Создать аккаунт')).toBeVisible()

    await page.getByLabelText('Имя').fill('Test User')
    await page.getByLabelText('Email').fill('test@example.com')
    await page.getByPlaceholder('Минимум 8 символов').fill('password123')
    await page.getByPlaceholder('Повторите пароль').fill('password123')
    await page.getByRole('button', { name: 'Зарегистрироваться' }).click()

    // Wait for registration to complete and navigate away
    await expect.element(page.getByText('Создать аккаунт')).not.toBeInTheDocument()

    app.cleanup()
  })

  test('navigates between login and registration', async ({ worker }) => {
    unauthenticated(worker)
    const app = await createTestApp({ initialRoute: '/sign-in' })

    // Login page visible
    await expect.element(page.getByText('Войти', { exact: true })).toBeVisible()

    // Navigate to registration
    await page.getByRole('link', { name: 'Зарегистрироваться' }).click()
    await expect.element(page.getByText('Создать аккаунт')).toBeVisible()

    // Navigate back to login
    await page.getByRole('link', { name: 'Войти' }).click()
    await expect.element(page.getByText('Войти', { exact: true })).toBeVisible()

    app.cleanup()
  })
})
