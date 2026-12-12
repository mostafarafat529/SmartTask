import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import { FiCheckCircle, FiEye, FiEyeOff } from 'react-icons/fi'
import Logo from '../components/common/Logo'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage } from '../utils/getErrorMessage'

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(50, 'Name must be 50 characters or fewer.'),
    email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

const fieldClass =
  'h-10 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15'

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const { register: registerUser, login } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const onSubmit = async (values) => {
    try {
      await registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to create account.'))
      return
    }

    try {
      await login({ email: values.email, password: values.password })
      toast.success('Account created. Welcome to SmartTask AI.')
      navigate('/dashboard', { replace: true })
    } catch {
      toast.success('Account created. Please sign in.')
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] px-4 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="flex flex-col items-center text-center">
          <Logo />
          <p className="mt-2 text-xs font-medium text-[#64748B]">
            Your Intelligent Task Assistant
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Create Account
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Start organizing your tasks and planning faster with SmartTask AI.
            </p>
          </div>

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className="block text-sm font-medium text-[#0F172A]">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                autoComplete="name"
                placeholder="Alex Morgan"
                aria-invalid={Boolean(errors.name)}
                className={`mt-1.5 ${fieldClass}`}
                {...register('name')}
              />
              {errors.name && <p className="mt-1 text-xs text-[#EF4444]">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#0F172A]">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="alex@company.com"
                aria-invalid={Boolean(errors.email)}
                className={`mt-1.5 ${fieldClass}`}
                {...register('email')}
              />
              {errors.email && <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-sm font-medium text-[#0F172A]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Minimum 8 characters"
                  aria-invalid={Boolean(errors.password)}
                  className={`${fieldClass} pl-3.5 pr-10`}
                  {...register('password')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-2 flex h-6 w-6 items-center justify-center rounded text-[#64748B] hover:text-[#0F172A]"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <FiEye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.password.message}</p>
              ) : (
                <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  <span>At least 8 characters</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#0F172A]">
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                aria-invalid={Boolean(errors.confirmPassword)}
                className={`mt-1.5 ${fieldClass}`}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-[#EF4444]">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 flex h-10 w-full items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#CBD5E1]"
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#64748B]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:text-[#1D4ED8]">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
