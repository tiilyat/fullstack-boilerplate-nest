import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Loader2 } from 'lucide-react'

import { Button } from '#/components/ui/button'
import { CardContent, CardDescription, CardHeader, CardTitle } from '#/components/ui/card'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '#/components/ui/input-otp'
import { useSendOtp, useVerifyOtp } from '#/hooks/use-auth'
import { useAuthFormStore } from '#/stores/auth-form-store'

const OTP_LENGTH = 6
const RESEND_COOLDOWN = 60

export function LoginOtpStep({ redirectTo }: { redirectTo?: string }) {
  const navigate = useNavigate()
  const email = useAuthFormStore((s) => s.email)
  const goBack = useAuthFormStore((s) => s.goBack)
  const reset = useAuthFormStore((s) => s.reset)

  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resendTimer, setResendTimer] = useState(RESEND_COOLDOWN)
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null)

  const sendOtp = useSendOtp()
  const verifyOtp = useVerifyOtp({
    onSuccess: () => {
      reset()
      void navigate({ to: redirectTo || '/' })
    },
    onError: (err) => {
      setError(err.message || 'Неверный код')
      setOtp('')
    },
  })

  useEffect(() => {
    if (resendTimer <= 0) return
    intervalRef.current = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [resendTimer])

  const handleComplete = useCallback(
    (value: string) => {
      setError(null)
      verifyOtp.mutate({ email, otp: value })
    },
    [email, verifyOtp],
  )

  function handleResend() {
    if (resendTimer > 0) return
    setError(null)
    sendOtp.mutate({ email })
    setResendTimer(RESEND_COOLDOWN)
  }

  function formatTimer(seconds: number) {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={goBack}
            aria-label="Вернуться назад"
            className="size-8 shrink-0 -ml-1 mt-0.5"
          >
            <ArrowLeft className="size-4" />
          </Button>
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl">Введите код</CardTitle>
            <CardDescription>{email}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 pt-2">
        <p className="text-sm text-muted-foreground">
          Мы отправили 6-значный код на вашу почту
        </p>

        <div className="flex justify-center">
          <InputOTP
            maxLength={OTP_LENGTH}
            value={otp}
            onChange={setOtp}
            onComplete={handleComplete}
            disabled={verifyOtp.isPending}
            autoFocus
          >
            <InputOTPGroup>
              {Array.from({ length: OTP_LENGTH }, (_, i) => (
                <InputOTPSlot key={i} index={i} className="size-11 text-lg" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        {error && (
          <p className="text-center text-sm text-destructive">{error}</p>
        )}

        <Button
          type="button"
          onClick={() => handleComplete(otp)}
          disabled={otp.length < OTP_LENGTH || verifyOtp.isPending}
          className="w-full"
        >
          {verifyOtp.isPending && <Loader2 className="animate-spin" />}
          Подтвердить
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Не пришёл код?{' '}
          {resendTimer > 0 ? (
            <span>Отправить снова через {formatTimer(resendTimer)}</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="text-primary font-medium hover:underline cursor-pointer"
            >
              Отправить снова
            </button>
          )}
        </p>
      </CardContent>
    </>
  )
}
