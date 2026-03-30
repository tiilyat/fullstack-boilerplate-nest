import { AnimatePresence, motion } from 'motion/react'
import { useAuthFormStore } from '#/stores/auth-form-store'

import { LoginEmailStep } from './login-email-step'
import { LoginMethodStep } from './login-method-step'
import { LoginPasswordStep } from './login-password-step'
import { LoginOtpStep } from './login-otp-step'

const variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 100 : -100,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -100 : 100,
    opacity: 0,
  }),
}

export function LoginFlow({ redirectTo }: { redirectTo?: string }) {
  const loginStep = useAuthFormStore((s) => s.loginStep)
  const loginMethod = useAuthFormStore((s) => s.loginMethod)
  const direction = useAuthFormStore((s) => s.direction)

  function renderStep() {
    switch (loginStep) {
      case 1:
        return <LoginEmailStep />
      case 2:
        return <LoginMethodStep />
      case 3:
        return loginMethod === 'otp' ? (
          <LoginOtpStep redirectTo={redirectTo} />
        ) : (
          <LoginPasswordStep redirectTo={redirectTo} />
        )
    }
  }

  return (
    <div className="overflow-hidden">
      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div
          key={loginStep}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: 'easeInOut' }}
        >
          {renderStep()}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
