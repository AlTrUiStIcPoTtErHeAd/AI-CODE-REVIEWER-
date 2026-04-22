'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Play, ChevronDown, Shield, GitPullRequest, Brain } from 'lucide-react'
import Link from 'next/link'
import { AnimatedButton } from '@/components/animated-button'
import { ParticleBackground } from '@/components/particle-background'
import { GlowingOrb } from '@/components/glowing-orb'
import { ScoreRing } from '@/components/score-ring'

const floatingStats = [
  { label: 'Code Quality', value: 94, color: 'cyan' as const },
  { label: 'Security', value: 87, color: 'emerald' as const },
  { label: 'Performance', value: 91, color: 'violet' as const },
]

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Particle Background */}
      <ParticleBackground variant="stars" />
      
      {/* Glowing Orbs */}
      <GlowingOrb color="cyan" size="xl" className="absolute top-20 right-[10%] opacity-40" />
      <GlowingOrb color="violet" size="lg" className="absolute bottom-40 left-[5%] opacity-30" />
      <GlowingOrb color="teal" size="md" className="absolute top-1/2 right-[5%] opacity-20" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 grid-pattern opacity-30" />
      
      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-cyan/30 mb-8"
            >
              <Brain className="w-4 h-4 text-cyan" />
              <span className="text-sm font-medium text-cyan">AI-Powered Developer Intelligence</span>
            </motion.div>

            {/* Hero Title */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6 font-[family-name:var(--font-space-grotesk)]">
              <span className="text-foreground">Your Intelligent</span>
              <br />
              <span className="gradient-text futuristic-underline">Code Reviewer</span>
              <span className="text-foreground">,</span>
              <br />
              <span className="text-foreground">Mentor &</span>
              <br />
              <span className="gradient-text-indigo">Developer Companion</span>
            </h1>

            {/* Description */}
            <p className="text-lg lg:text-xl text-muted-foreground max-w-xl mb-8 leading-relaxed">
              AI-powered code reviews, security scanning, GitHub PR analysis, 
              developer mentorship, and repository insights. 
              Elevate your code quality to new heights.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 mb-12">
              <Link href="/dashboard">
                <AnimatedButton size="lg" glow className="group">
                  Start Reviewing
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </AnimatedButton>
              </Link>
              <AnimatedButton variant="outline" size="lg" className="group">
                <Play className="w-5 h-5" />
                Watch Demo
              </AnimatedButton>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald" />
                <span>SOC2 Compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <GitPullRequest className="w-5 h-5 text-cyan" />
                <span>10M+ PRs Reviewed</span>
              </div>
            </div>
          </motion.div>

          {/* Right Content - Floating Dashboard Preview */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative hidden lg:block"
          >
            {/* Main Dashboard Card */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative glass rounded-2xl p-6 border border-border/50"
            >
              {/* Dashboard Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-foreground">Code Analysis</h3>
                  <p className="text-sm text-muted-foreground">frontend-app/src</p>
                </div>
                <div className="px-3 py-1 rounded-full bg-emerald/20 text-emerald text-sm font-medium">
                  Healthy
                </div>
              </div>

              {/* Score Rings */}
              <div className="flex justify-center gap-8 mb-6">
                {floatingStats.map((stat, index) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.2 }}
                    className="text-center"
                  >
                    <ScoreRing score={stat.value} size="sm" color={stat.color} />
                    <p className="text-xs text-muted-foreground mt-2">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Mock Code Preview */}
              <div className="bg-background/50 rounded-lg p-4 font-mono text-sm">
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <span className="text-cyan">// AI Suggestion</span>
                </div>
                <code className="text-emerald">{'+ const data = await fetchData();'}</code>
                <br />
                <code className="text-destructive">{'- const data = fetchData();'}</code>
              </div>
            </motion.div>

            {/* Floating Cards */}
            <motion.div
              animate={{ y: [0, -15, 0], x: [0, 5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="absolute -top-8 -right-8 glass rounded-xl p-4 border border-cyan/30"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-cyan/20 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-cyan" />
                </div>
                <div>
                  <p className="text-sm font-medium">Security Scan</p>
                  <p className="text-xs text-muted-foreground">0 vulnerabilities</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -12, 0], x: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-4 -left-8 glass rounded-xl p-4 border border-violet/30"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet/20 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-violet" />
                </div>
                <div>
                  <p className="text-sm font-medium">AI Mentor</p>
                  <p className="text-xs text-muted-foreground">12 suggestions</p>
                </div>
              </div>
            </motion.div>

            {/* Orbit Ring */}
            <div className="absolute inset-0 -z-10">
              <svg className="w-full h-full" viewBox="0 0 400 400">
                <motion.ellipse
                  cx="200"
                  cy="200"
                  rx="180"
                  ry="100"
                  fill="none"
                  stroke="url(#gradient)"
                  strokeWidth="1"
                  strokeDasharray="10 5"
                  initial={{ rotate: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
                  style={{ transformOrigin: 'center' }}
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.5" />
                    <stop offset="50%" stopColor="#818cf8" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.5" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2 text-muted-foreground"
        >
          <span className="text-xs uppercase tracking-wider">Scroll to explore</span>
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </motion.div>
    </section>
  )
}
