import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { registerSchema } from '../../utils/validation'
import { PageTransition } from '../../components/common/MotionPrimitives'
import { Button } from '../../components/common/Button'

export function RegisterPage() {
  const { register: registerUser, isAuthLoading, isMockMode } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [apiError, setApiError] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmit = async (values) => {
    setApiError(null)
    try {
      const result = await registerUser({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
      })
      showToast({
        type: 'success',
        title: 'Account created',
        description: result.token || isMockMode
          ? 'You are now signed in.'
          : 'Please sign in with your new credentials.',
      })
      navigate(result.token || isMockMode ? '/events' : '/login', { replace: true })
    } catch (err) {
      setApiError(err.message || 'Unable to create account. Please try again.')
    }
  }

  return (
    <PageTransition className="flex min-h-[calc(100vh-14rem)] items-center justify-center bg-[#F7FAFF] px-4 py-12 sm:px-6">
      <div className="w-full max-w-md rounded-2xl border border-[#E8EEF7] bg-white p-7 shadow-[0_12px_32px_rgba(23,37,84,0.06)] sm:p-9">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Get Started
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172554]">
            Create your TESSERA account
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Find your next great experience and manage your bookings.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-4">
          {apiError && (
            <div
              role="alert"
              className="rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#DC2626]"
            >
              {apiError}
            </div>
          )}

          <div>
            <label
              htmlFor="register-fullName"
              className="mb-1.5 block text-xs font-semibold text-[#172554]"
            >
              Full Name
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-fullName"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                className={`h-11 w-full rounded-xl border pr-4 pl-10 text-sm text-[#172554] focus:outline-none ${
                  errors.fullName
                    ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                    : 'border-[#E8EEF7] bg-[#F7FAFF]/50 focus:border-[#2563EB] focus:bg-white'
                }`}
                {...register('fullName')}
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-xs font-semibold text-[#172554]"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className={`h-11 w-full rounded-xl border pr-4 pl-10 text-sm text-[#172554] focus:outline-none ${
                  errors.email
                    ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                    : 'border-[#E8EEF7] bg-[#F7FAFF]/50 focus:border-[#2563EB] focus:bg-white'
                }`}
                {...register('email')}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-semibold text-[#172554]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="At least 8 characters with a number"
                className={`h-11 w-full rounded-xl border pr-11 pl-10 text-sm text-[#172554] focus:outline-none ${
                  errors.password
                    ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                    : 'border-[#E8EEF7] bg-[#F7FAFF]/50 focus:border-[#2563EB] focus:bg-white'
                }`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#64748B] hover:text-[#172554]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-confirmPassword"
              className="mb-1.5 block text-xs font-semibold text-[#172554]"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                className={`h-11 w-full rounded-xl border pr-11 pl-10 text-sm text-[#172554] focus:outline-none ${
                  errors.confirmPassword
                    ? 'border-[#DC2626] bg-[#DC2626]/[0.02]'
                    : 'border-[#E8EEF7] bg-[#F7FAFF]/50 focus:border-[#2563EB] focus:bg-white'
                }`}
                {...register('confirmPassword')}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#64748B] hover:text-[#172554]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.confirmPassword.message}</p>
            )}
          </div>

          <Button type="submit" size="lg" isLoading={isAuthLoading} className="mt-2 w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">
            Sign in
          </Link>
        </p>
      </div>
    </PageTransition>
  )
}
