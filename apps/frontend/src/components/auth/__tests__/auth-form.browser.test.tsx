import { AuthForm } from '#/components/auth/auth-form'
import { useAuthFormStore } from '#/stores/auth-form-store'
import { signInEmailURL, signUpEmailURL } from '#/tests/mocks/handlers/auth'
import { renderComponent } from '#/tests/render-component-test'
import { test } from '#/tests/test-extend-msw'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect } from 'vitest'
import { page } from 'vitest/browser'

beforeEach(() => {
  useAuthFormStore.getState().reset()
})

describe('AuthForm', () => {
  // Basic render tests
  test('renders login form by default', async () => {
    await renderComponent(<AuthForm />)

    await expect.element(page.getByText('Войти')).toBeVisible()
    await expect.element(page.getByLabelText('Email')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Продолжить' })).toBeVisible()
  })

  test('continue button is disabled when email is empty', async () => {
    await renderComponent(<AuthForm />)

    const button = page.getByRole('button', { name: 'Продолжить' })
    await expect.element(button).toBeDisabled()
  })

  test('continue button enables after entering valid email', async () => {
    await renderComponent(<AuthForm />)

    const input = page.getByLabelText('Email')
    await input.fill('test@example.com')

    const button = page.getByRole('button', { name: 'Продолжить' })
    await expect.element(button).toBeEnabled()
  })

  // Navigation between steps
  test('navigates back through login steps', async () => {
    await renderComponent(<AuthForm />)

    // Step 1: enter email
    await page.getByLabelText('Email').fill('test@example.com')
    await page.getByRole('button', { name: 'Продолжить' }).click()

    // Step 2: method selection
    await expect.element(page.getByText('Выберите способ')).toBeVisible()

    // Go back to step 1
    await page.getByRole('button', { name: 'Вернуться назад' }).click()
    await expect.element(page.getByLabelText('Email')).toBeVisible()
    // Email preserved
    await expect.element(page.getByLabelText('Email')).toHaveValue('test@example.com')

    // Go forward again
    await page.getByRole('button', { name: 'Продолжить' }).click()
    await expect.element(page.getByText('Выберите способ')).toBeVisible()

    // Choose password, then go back
    await page.getByRole('button', { name: /Пароль/ }).click()
    await expect.element(page.getByText('Введите пароль')).toBeVisible()
    await page.getByRole('button', { name: 'Вернуться назад' }).click()
    await expect.element(page.getByText('Выберите способ')).toBeVisible()
  })

  // Registration validation
  test('shows validation errors for invalid registration fields', async () => {
    useAuthFormStore.getState().setMode('register')
    await renderComponent(<AuthForm />)

    // Short name - fill then click elsewhere to trigger blur
    await page.getByLabelText('Имя').fill('A')
    await page.getByLabelText('Email').click()
    await expect.element(page.getByText('Имя должно содержать минимум 2 символа')).toBeVisible()

    // Short password
    await page.getByPlaceholder('Минимум 8 символов').fill('123')
    await page.getByPlaceholder('Повторите пароль').click()
    await expect
      .element(page.getByText('Пароль должен содержать минимум 8 символов'))
      .toBeVisible()

    // Mismatched passwords
    await page.getByPlaceholder('Минимум 8 символов').fill('password123')
    await page.getByPlaceholder('Повторите пароль').fill('different')
    await page.getByLabelText('Email').click()
    await expect.element(page.getByText('Пароли не совпадают')).toBeVisible()
  })

  test('auto-populates name from email and stops after manual edit', async () => {
    useAuthFormStore.getState().setMode('register')
    await renderComponent(<AuthForm />)

    // Type email - name auto-populates
    await page.getByLabelText('Email').fill('john.doe@example.com')
    await expect.element(page.getByLabelText('Имя')).toHaveValue('john.doe')

    // Manually edit name
    await page.getByLabelText('Имя').fill('Custom Name')

    // Change email - name should NOT change
    await page.getByLabelText('Email').fill('other@example.com')
    await expect.element(page.getByLabelText('Имя')).toHaveValue('Custom Name')
  })

  // Error handling
  test('shows error and clears password on wrong credentials', async ({ worker }) => {
    worker.use(
      http.post(signInEmailURL, () =>
        HttpResponse.json(
          { message: 'Invalid email or password', code: 'INVALID_EMAIL_OR_PASSWORD' },
          { status: 401 },
        ),
      ),
    )

    await renderComponent(<AuthForm />)

    // Navigate to password step
    await page.getByLabelText('Email').fill('test@example.com')
    await page.getByRole('button', { name: 'Продолжить' }).click()
    await page.getByRole('button', { name: /Пароль/ }).click()

    // Enter wrong password
    await page.getByLabelText('Пароль').fill('wrongpassword')
    await page.getByRole('button', { name: 'Войти' }).click()

    // Error shown, password cleared
    await expect.element(page.getByText(/Invalid email or password|Неверный пароль/)).toBeVisible()
    await expect.element(page.getByLabelText('Пароль')).toHaveValue('')
  })

  test('shows server error on registration failure', async ({ worker }) => {
    worker.use(
      http.post(signUpEmailURL, () =>
        HttpResponse.json(
          { message: 'User already exists', code: 'USER_ALREADY_EXISTS' },
          { status: 409 },
        ),
      ),
    )

    useAuthFormStore.getState().setMode('register')
    await renderComponent(<AuthForm />)

    await page.getByLabelText('Имя').fill('Test User')
    await page.getByLabelText('Email').fill('test@example.com')
    await page.getByPlaceholder('Минимум 8 символов').fill('password123')
    await page.getByPlaceholder('Повторите пароль').fill('password123')
    await page.getByRole('button', { name: 'Зарегистрироваться' }).click()

    await expect.element(page.getByText(/User already exists|Ошибка регистрации/)).toBeVisible()
  })

})
