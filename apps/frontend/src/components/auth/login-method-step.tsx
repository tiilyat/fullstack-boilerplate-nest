import { ArrowLeft, Lock, Mail } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { useAuthFormStore } from '#/stores/auth-form-store'
import { useSendOtp } from '#/hooks/use-auth'

export function LoginMethodStep() {
  const email = useAuthFormStore((s) => s.email)
  const goToStep = useAuthFormStore((s) => s.goToStep)
  const goBack = useAuthFormStore((s) => s.goBack)
  const setLoginMethod = useAuthFormStore((s) => s.setLoginMethod)
  const sendOtp = useSendOtp()

  function handlePassword() {
    setLoginMethod('password')
    goToStep(3)
  }

  function handleOtp() {
    setLoginMethod('otp')
    sendOtp.mutate({ email })
    goToStep(3)
  }

  return (
    <>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={goBack}
            aria-label="Вернуться назад"
            className="size-8 shrink-0 -ml-1 mt-0.5"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl">Выберите способ</CardTitle>
            <CardDescription>{email}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 pt-2">
        <button
          type="button"
          onClick={handlePassword}
          className="flex items-center gap-4 rounded-lg border p-4 text-left transition-colors hover:border-foreground/30 hover:bg-muted/30 cursor-pointer"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <Lock className="size-4" />
          </div>
          <div>
            <p className="text-sm font-medium">Пароль</p>
            <p className="text-sm text-muted-foreground">Войти с помощью пароля</p>
          </div>
        </button>

        <button
          type="button"
          onClick={handleOtp}
          className="flex items-center gap-4 rounded-lg border p-4 text-left transition-colors hover:border-foreground/30 hover:bg-muted/30 cursor-pointer"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
            <Mail className="size-4" />
          </div>
          <div>
            <p className="text-sm font-medium">Код по email</p>
            <p className="text-sm text-muted-foreground">Получить одноразовый код на почту</p>
          </div>
        </button>
      </CardContent>
    </>
  )
}
