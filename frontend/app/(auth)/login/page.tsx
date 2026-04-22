'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Github, ArrowRight } from 'lucide-react'
import { AnimatedButton } from '@/components/animated-button'
import { cn } from '@/lib/utils'
import { useLoginMutation } from '@/src/hooks/api/useAuth'
import { toast } from 'sonner'
import { useGithubAuthUrlMutation } from '@/src/hooks/api/useGithub'

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const loginMutation = useLoginMutation()
  const githubUrlMutation = useGithubAuthUrlMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await loginMutation.mutateAsync({ email, password })
      toast.success('Welcome back!')
      router.push('/dashboard')
    } catch (error: any) {
      toast.error(error?.message ?? 'Login failed')
    }
  }

  const handleGithubLogin = async () => {
    try {
      const url = await githubUrlMutation.mutateAsync()
      window.open(url, 'github-auth', 'width=600,height=700')
    } catch (error: any) {
      toast.error(error?.message ?? 'Failed to start GitHub auth')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold mb-2 font-[family-name:var(--font-space-grotesk)]">
          Welcome Back
        </h2>
        <p className="text-muted-foreground">
          Sign in to continue to CodeSage AI
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Email Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Email</label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={cn(
                'w-full h-12 pl-12 pr-4 rounded-xl',
                'bg-card/50 border border-border/50',
                'text-foreground placeholder:text-muted-foreground',
                'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50',
                'transition-all duration-200'
              )}
              required
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-foreground">Password</label>
            <Link 
              href="/forgot-password" 
              className="text-sm text-cyan hover:text-cyan/80 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={cn(
                'w-full h-12 pl-12 pr-12 rounded-xl',
                'bg-card/50 border border-border/50',
                'text-foreground placeholder:text-muted-foreground',
                'focus:outline-none focus:border-cyan/50 focus:ring-1 focus:ring-cyan/50',
                'transition-all duration-200'
              )}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <AnimatedButton 
          type="submit" 
          glow 
          className="w-full h-12" 
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending ? (
            <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
          ) : (
            <>
              Sign In
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </AnimatedButton>

        {/* Divider */}
        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border/50" />
          </div>
          <div className="relative flex justify-center">
            <span className="px-4 text-sm text-muted-foreground bg-background">
              Or continue with
            </span>
          </div>
        </div>

        {/* Social Login */}
        <AnimatedButton 
          type="button" 
          variant="outline" 
          className="w-full h-12"
          onClick={handleGithubLogin}
          disabled={githubUrlMutation.isPending}
        >
          <Github className="w-5 h-5" />
          {githubUrlMutation.isPending ? 'Loading GitHub...' : 'Continue with GitHub'}
        </AnimatedButton>
      </form>

      {/* Sign Up Link */}
      <p className="text-center text-muted-foreground mt-8">
        {"Don't have an account?"}{' '}
        <Link href="/signup" className="text-cyan hover:text-cyan/80 transition-colors font-medium">
          Sign up
        </Link>
      </p>
    </motion.div>
  )
}
