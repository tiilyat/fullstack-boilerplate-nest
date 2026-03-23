import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { useRegisterEmail } from '#/hooks/use-auth'
import { useAuthFormStore } from '#/stores/auth-form-store'

const fieldValidators: Partial<Record<string, (values: { name: string; password: string; confirmPassword: string }) => string | null>> = {
  name: ({ name }) => (name.length > 0 && name.length < 2 ? 'Имя должно содержать минимум 2 символа' : null),
  password: ({ password }) => (password.length > 0 && password.length < 8 ? 'Пароль должен содержать минимум 8 символов' : null),
  confirmPassword: ({ password, confirmPassword }) => (confirmPassword && confirmPassword !== password ? 'Пароли не совпадают' : null),
}

function useRegisterForm() {
  const navigate = useNavigate()
  const email = useAuthFormStore((s) => s.email)
  const setEmail = useAuthFormStore((s) => s.setEmail)
  const reset = useAuthFormStore((s) => s.reset)

  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [nameManuallyEdited, setNameManuallyEdited] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const registerMutation = useRegisterEmail({
    onSuccess: () => {
      reset()
      void navigate({ to: '/' })
    },
    onError: (err) => {
      setError(err.message || 'Ошибка регистрации')
    },
  })

  function handleEmailChange(value: string) {
    setEmail(value)
    if (!nameManuallyEdited) {
      setName(value.split('@')[0] ?? '')
    }
  }

  function handleNameChange(value: string) {
    setName(value)
    setNameManuallyEdited(true)
  }

  function validateField(field: string) {
    const validator = fieldValidators[field]
    const errorMsg = validator ? validator({ name, password, confirmPassword }) : null
    setFieldErrors((prev) => {
      const next = { ...prev }
      if (errorMsg) {
        next[field] = errorMsg
        return next
      }
      delete next[field]
      return next
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const errors: Record<string, string> = {}
    if (name.length < 2) errors.name = 'Имя должно содержать минимум 2 символа'
    if (password.length < 8) errors.password = 'Пароль должен содержать минимум 8 символов'
    if (confirmPassword !== password) errors.confirmPassword = 'Пароли не совпадают'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    registerMutation.mutate({ name, email, password })
  }

  const isFormValid =
    name.length >= 2 &&
    email.includes('@') &&
    password.length >= 8 &&
    confirmPassword === password

  return {
    email, name, password, confirmPassword, showPassword, error, fieldErrors,
    isFormValid, isPending: registerMutation.isPending,
    handleEmailChange, handleNameChange, validateField, handleSubmit,
    setPassword, setConfirmPassword, setShowPassword,
  }
}

export function RegisterForm() {
  const form = useRegisterForm()

  return (
    <form onSubmit={form.handleSubmit}>
      <CardHeader className="pb-4">
        <CardTitle className="text-xl">Создать аккаунт</CardTitle>
        <CardDescription>Заполните данные для регистрации</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 pt-2">
        {form.error && (
          <p className="text-sm text-destructive">{form.error}</p>
        )}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-name">Имя</Label>
          <Input
            id="register-name"
            type="text"
            placeholder="Иван Иванов"
            value={form.name}
            onChange={(e) => form.handleNameChange(e.target.value)}
            onBlur={() => form.validateField('name')}
            autoFocus
            required
          />
          {form.fieldErrors.name && (
            <p className="text-sm text-destructive">{form.fieldErrors.name}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-email">Email</Label>
          <Input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => form.handleEmailChange(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-password">Пароль</Label>
          <div className="relative">
            <Input
              id="register-password"
              type={form.showPassword ? 'text' : 'password'}
              placeholder="Минимум 8 символов"
              value={form.password}
              onChange={(e) => form.setPassword(e.target.value)}
              onBlur={() => form.validateField('password')}
              className="pr-10"
              required
            />
            <button
              type="button"
              onClick={() => form.setShowPassword(!form.showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              tabIndex={-1}
            >
              {form.showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {form.fieldErrors.password && (
            <p className="text-sm text-destructive">{form.fieldErrors.password}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="register-confirm-password">Подтвердите пароль</Label>
          <Input
            id="register-confirm-password"
            type="password"
            placeholder="Повторите пароль"
            value={form.confirmPassword}
            onChange={(e) => form.setConfirmPassword(e.target.value)}
            onBlur={() => form.validateField('confirmPassword')}
            required
          />
          {form.fieldErrors.confirmPassword && (
            <p className="text-sm text-destructive">{form.fieldErrors.confirmPassword}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={!form.isFormValid || form.isPending}
          className="w-full mt-1"
        >
          {form.isPending && <Loader2 className="animate-spin" />}
          Зарегистрироваться
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Уже есть аккаунт?{' '}
          <Link to="/sign-in" search={{ redirectTo: '' }} className="text-primary font-medium hover:underline">
            Войти
          </Link>
        </p>
      </CardContent>
    </form>
  )
}
